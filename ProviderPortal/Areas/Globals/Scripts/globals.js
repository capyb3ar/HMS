var actionUrl = null;
var interval = 10000;

function initHeartBeat(url) {
    actionUrl = url;
    setInterval(heartBeat, interval);
}

function heartBeat() {
    $.ajax({
        type: "POST",
        url: actionUrl
    }).done(function (res) {
        if (res == "Success") {
            if (sessionStorage.getItem("heartbeat") == null) {
                sessionStorage.setItem("heartbeat", new Date());

                $.post(
                    urlSetter.replace('Action', 'signout').replace('Controller', 'dashboard').replace('Area', 'home'),
                    {
                        isexpired: true
                    },
                    function () {
                        //swal(
                        //    'Your session has expired.',
                        //    'Kindly log back in.',
                        //    'warning',
                        //).then(function () {

                        //});
                        SwalYes({
                            title: "Your session has expired.",
                            type: "info",
                            html: 'Kindly log back in.',
                            confirmButtonText: "Ok"
                        }, function () {
                            window.location = "/";
                        });
                    });
            }
        }
    });
}

const channel = new BroadcastChannel('sync-session-storage');

function getSessionData() {
    const keys = ['heartbeat'];
    const data = keys.reduce((obj, key) => {
        const value = sessionStorage.getItem(key);
        return (value === null) ? obj : { ...obj, [key]: value };
    }, {});
    return (Object.keys(data).length === keys.length) ? data : null;
}

function listenSync() {
    channel.onmessage = (e) => {
        if (e.data.request !== 'sync') return;
        const sessionData = getSessionData();
        if (!sessionData) return; // Don't respond if you don't have the data
        channel.postMessage({ sessionData, response: 'sync' });
    };
}

function requestSessionData() {
    return new Promise((resolve, reject) => {
        try {
            // Run a timer in case we never hear from another context
            const timerId = setTimeout(reject, 500); // use whatever time makes sense for you
            channel.onmessage = (e) => {
                if (e.data.response !== 'sync') return;
                clearTimeout(timerId);
                resolve(e.data.sessionData);
            };
            channel.postMessage({ request: 'sync' });
        } catch (err) {
            reject(err);
        }
    });
}

async function session() {
    if (!getSessionData()) {
        const sessionData = await requestSessionData();
        // ^ probably want to put a try/catch around this and handle the case
        // where there is no tab to get the data from
        Object.keys(sessionData).forEach((key) => {
            sessionStorage.setItem(key, sessionData[key]);
        });
        // Once you have the data, then listen to see if you can share it
        listenSync();
    }
}

let Globals = function () {

    let UserProfile = {
        modal: $('#userProfileModal'),
        vars: {
            userDetails: null,
        },
        modalEvents: function () {
            let _this = UserProfile,
                modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
               // _this.vars.saveCallback = e.relatedTarget.modalProps.saveCallback;
               
            });

            modal.on('shown.bs.modal', function (e) {
                _this.setUserDetails();

            });

            modal.on('hide.bs.modal', function (e) {
                modal.find('input[type=text]').val("");

            });

        },
        setUserDetails: async function () {
            let _this = UserProfile,
                modal = _this.modal;

            blockUi(modal.find(".modal-content"), "Loading...");

            _this.vars.userDetails = await _this.getUserInfo();
            let usertype = "";

            switch (_this.vars.userDetails.usertype) {
                case 1:
                    usertype = "DOCTOR";
                    break;
                case 2:
                    usertype = "NURSE";
                    break;
                case 3:
                    usertype = "CONCIERGE";
                    break;
                case 4:
                    usertype = "DOCTOR SECRETARY";
                    break;
                case 5:
                    usertype = "CUSTOMER SERVICE REPRESENTATIVE";
                    break;
                default:
                    usertype = "NOT SPECIFIED";
            }

            modal.find("#txtFullName").val(_this.vars.userDetails.fullname);
            modal.find("#txtStatus").val(_this.vars.userDetails.status);
            modal.find("#txtUserName").val(_this.vars.userDetails.username);
            modal.find("#txtMobileNo").val(_this.vars.userDetails.mobileno);
            modal.find("#txtEmailAddress").val(_this.vars.userDetails.emailaddress);
            modal.find("#dateRegistered").val(convertDateMMDDYYYY(_this.vars.userDetails.dateregistered));
            modal.find("#txtUserType").val(usertype);

            unBlockUi(modal.find(".modal-content"));
        },
        getUserInfo: async function () {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'user-profile').replace('Controller', 'global-features').replace('Area', 'globals'),
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                            reject(res);
                        }
                    }
                );
            });
        },
        init() {
            UserProfile.modalEvents();
        }
    }

    let StatisticsReport = {
        modal: $('#loaStatisticsModal'),
        modalEvents: function () {
            let _this = StatisticsReport,
                modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
                // _this.vars.saveCallback = e.relatedTarget.modalProps.saveCallback;

            });

            modal.on('shown.bs.modal', function (e) {
                _this.plotChart();

            });

            modal.on('hide.bs.modal', function (e) {


            });

        },
        getStatisticsReport: async function () {
            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'get-statistics-report').replace('Controller', 'global-features').replace('Area', 'globals'),
                    {
                        datefrom: moment().subtract(7, "days").format("MM/DD/YYYY"),
                        dateto: moment().format("MM/DD/YYYY"),
                    },
                    function (res) {
                        if (res.hasOwnProperty("data")) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                            reject(res);
                        }
                    }
                ).always(function () {

                });
            });
        },
        plotChart: async function () {
            let _this = StatisticsReport;
            let modal = _this.modal;

            blockUi(modal.find(".modal-content"), "Loading...");

            let arrDays = [];
            let arrValue = [];

            let data = await _this.getStatisticsReport();

            data = data.sort(function (a, b) {
                return new Date(b.dashdate) - new Date(a.dashdate)
            })


            for (var i = 0; i < 7; i++) {
                let day = moment().subtract(i, "days").format("MM/DD/YYYY");
                let monthDay = moment().subtract(i, "days").format("MMM DD");
                let isExists = data.filter(function (a) {
                    return moment(a["dashdate"]).format("MM/DD/YYYY") === day;
                });

                if (isExists.length > 0) {
                    arrValue.push(isExists[0]["ctr"])
                } else {
                    arrValue.push(0)
                }

                arrDays.push(monthDay);
            }

            var barChartData = {
                labels: arrDays,
                datasets: [{
                    label: 'LOA Request',
                    backgroundColor: '#3fc2ba',
                    borderColor: '#3fc2ba',
                    borderWidth: 3,
                    fill: false,
                    data: arrValue
                }]

            };

            let context = document.getElementById('chartStatisticsReports').getContext('2d');
            var chart = new Chart(context, {
                type: 'line',
                data: barChartData,
                options: {
                    title: {
                        display: false,
                    },
                    legend: false,
                    tooltips: {
                        mode: 'index',
                        intersect: false
                    },
                    responsive: true,
                    scales: {
                        xAxes: [{
                            display: true,
                            scaleLabel: {
                                display: true,
                                labelString: 'Day'
                            }
                        }],
                        yAxes: [{
                            display: true,
                            scaleLabel: {
                                display: true,
                                labelString: 'Value'
                            }
                        }]
                    }
                }
            });

            modal.find(".panel-head-title").html(`Period of ${moment().subtract(6, "days").format("MMMM DD, YYYY")} until ${moment().format("MMMM DD, YYYY")}`)

            unBlockUi(modal.find(".modal-content"));
        },
        init() {
            StatisticsReport.modalEvents();
        }
    };

    let ListOfHospitals = {
        modal: $('#listOfHospitalsModal'),
        dt: null,
        isDtAlreadyReloaded: false,
        querySource: function (objCustom) {
            let _this = ListOfHospitals;
            let modal = _this.modal;
            let objDefault = {
                searchkey: modal.find('#txtSearchKey').val(),
                doctorcode: 0,
            };

            if (typeof objCustom === 'object') {
                for (let i in objCustom) {
                    objDefault[i] = objCustom[i];
                }
            }

            return objDefault;
        },
        modalEvents: function () {
            let _this = ListOfHospitals;
            let modal = _this.modal;

            modal.on('show.bs.modal', function (event) {
                if (event.relatedTarget === undefined) {
                    modal.find('#btnCancel').hide();
                } else {
                    modal.find('#btnCancel').show();
                }
            });

            modal.on('shown.bs.modal', function (event) {
                _this.dtListOfHospitals();
            });

            modal.on('hidden.bs.modal', function (e) {
                if (_this.dt) {
                    $('#dtListOfHospitals').KTDatatable().destroy();
                }
                _this.dt = null;
            });
        },
        dtListOfHospitals: function () {
            let _this = ListOfHospitals;
            let modal = _this.modal;

            let dtContainer = function () {
                return modal.find('#dtListOfHospitals');
            }

            let datatable = function () {

                _this.dt = dtContainer().KTDatatable({
                    data: {
                        type: 'remote',
                        source: {
                            read: {
                                url: urlSetter.replace('Action', 'list-of-hospitals').replace('Controller', 'dashboard').replace('Area', 'home'),
                                params: _this.querySource(),
                                map: function (raw) {
                                    return raw.data
                                }
                            }
                        },
                        saveStorage: {
                            webstorage: false,
                            cookie: false
                        },
                        pageSize: 20,
                        serverPaging: true,
                        serverFiltering: true,
                        serverSorting: true
                    },
                    layout: dtOptions.layout({
                        height: 350,
                        minHeight: 300,
                    }),
                    sortable: false,
                    pagination: true,
                    rows: {
                        autoHide: false,
                        beforeTemplate: function (row, data, index) {

                        },
                        afterTemplate: function (row, data, index) {
                            $(row).prop('rowData', data);
                            $(row).find('.dropdown-menu').prop('rowData', data);

                            dt_rowtabindex({
                                row: row
                            });

                            $(row).on('click', function (e) {
                                e.preventDefault();
                                selectHospital();
                            });

                            async function selectHospital() {

                                let setGlobalAccount = await _this.setGlobalAccount(data.providercode);

                                if (setGlobalAccount) {
                                    _this.modal.modal('hide');
                                    $('meta[name=userinfo]').attr("data-showlistofaccounts", 0);
                                    location.reload();
                                }
                            }



                        },
                    },
                    columns: [
                        //{
                        //    field: 'select',
                        //    width: 50,
                        //    title: '',
                        //    autoHide: false,
                        //    textAlign: 'center',
                        //    template: function (row) {
                        //        return `
                        //                     <div class="btn btn-sm btn-clean btn-icon btn-icon-md" data-toggle="tooltip" data-placement="top" title="Select Account">
                        //                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md select-account">
                        //                                <i class="la la-check"></i>
                        //                            </a>
                        //                        </div>
                        //                    `;
                        //    }
                        //},
                        {
                            field: 'code',
                            title: 'Provider Code',
                        },
                        {
                            field: 'providername',
                            title: 'Provider Name',
                            width: 200
                        }]
                });

                _this.dt.on('kt-datatable--on-init', e => {
                    dtContainer().prop('isKDatatable', true);

                    //unBlockUi(dtContainer().parent());
                });

                _this.dt.on('kt-datatable--on-layout-updated', function () {
                    dtContainer().prop('isKDatatable', true);
                    dtContainer().fadeIn(250, function () {
                        unBlockUi(dtContainer().parent());
                    });

                    //_this.dtMemberEligibilitEvents(dtContainer());

                });

            };

            datatable();
        },
        filter:function() {
            let _this = ListOfHospitals;
            let modal = _this.modal;

            modal.find('input[type="text"]:not(.quick-search)').on('keydown', function (e) {
                if (e.which === 13) {
                    e.preventDefault();
                    FilterDataTable();
                }
            });

            function FilterDataTable() {
                if ($('#dtListOfHospitals').prop('isKDatatable')) {
                    localStorage.clear();

                    let paging = _this.dt.getDataSourceParam("pagination");
                    paging.page = 1;

                    _this.dt.setDataSourceParam("pagination", paging);

                    $('#dtListOfHospitals').KTDatatable().destroy();
                    let querySource = {
                        ..._this.querySource()
                    }
                    _this.dtListOfHospitals(querySource);
                }
            }
        },
        setGlobalAccount: async function (_providerCode) {
            return new Promise(async (resolve, reject) => {
                await $.ajax({
                    type: "POST",
                    url: urlSetter.replace('Action', 'set-global-account').replace('Controller', 'dashboard').replace('Area', 'home'),
                    data: {
                        providercode: _providerCode,
                        __RequestVerificationToken: $('.layout-container').find('input[name="__RequestVerificationToken"]').val()
                    },
                    success: function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                            reject(res);
                        }
                    }
                });
            });
            //return new Promise(async (resolve, reject) => {
            //    await $.getJSON(
            //        urlSetter.replace('Action', 'set-global-account').replace('Controller', 'dashboard').replace('Area', 'home'),
            //        {
            //            providercode: _providerCode
            //        },
            //        function (res) {
            //            if (res.hasOwnProperty('data')) {
            //                resolve(res.data);
            //            } else {
            //                ApiErrorException(res);
            //                reject(res);
            //            }
            //        }
            //    );
            //});
        },
        hotkeys: function () {
            let _this = this;

            setLedgerHotKeys({
                modalID: 'listOfHospitalsModal',
                ledgerID: 'dtListOfHospitals',
                onEnter: function (dt, elFocused) {
                    let elRow = dt.find('table > tbody > tr:first');

                    if (elFocused.is('#dtListOfHospitals tr')) {
                        elFocused.find('td:first-child a:first').trigger('click');
                    }
                },
                onCtrlG: function (dt, elFocused) {
                    dt.find('tbody tr:first').focus();
                },
                fulldirect: true
            });
        },
        init: function () {
            ListOfHospitals.modalEvents();
            ListOfHospitals.filter();
            ListOfHospitals.hotkeys();
        }
    };

    let UpdateProfilePicture = {
        modal: $('#uploadProfilePictureModal'),
        dropZone: null,
        vars: {
            saveCallback: null,
        },
        dzInit: function () {
            let _this = UpdateProfilePicture,
                modal = _this.modal,
                container = modal.find("#formUpdateProfilePictureModal");

            container.dropzone({
                url: urlSetter.replace("Action", "upload-profile-pic").replace("Controller", "dashboard").replace("Area", "home"),
                paramName: "file",
                maxFiles: 1,
                maxFilesize: 5,
                addRemoveLinks: true,
                autoProcessQueue: false,
                accept: function (file, done) {
                    done();
                }, init: function () {
                    let elDZ = this;
                    _this.dropZone = elDZ;
                    this.on("addedfile", function () {
                        if (this.files[1] !== null) {
                            modal.find('.dz-message, .dz-success-mark, .dz-error-mark, .dz-size').hide();
                        }
                        _this.vars.files = this.files;
                    }).on("removedfile", function () {
                        modal.find('.dz-message').show();
                    }).on("success", async function (response, data) {
                        if (response.status === "success") {
                            if (data.hasOwnProperty('data')) {

                                let profilePic = await _this.getProfilePicture();

                                if (typeof _this.vars.saveCallback == "function") {
                                    _this.vars.saveCallback(profilePic);
                                }

                                toastrSuccess('The Profile Picture has been successfully updated.');

                                modal.modal('hide');
                            } else {
                                ApiErrorException(data);
                            }

                            unBlockUi(modal.find('.modal-body'));
                            elDZ.removeAllFiles();
                        }
                    }).on("processing", function (file) {


                    }).on("sending", function (file, xhr, formData) {

                        blockUi(modal.find('.modal-body'), "Uploading...");
                    });

                    modal.find('#btnUpdateProfilePicture').on('click', async function (e) {
                        e.preventDefault();

                        let imgSrc = $("#uploadProfilePictureModal").find(".dz-image img").attr("src");
                        modal.find('#imgProfile').attr('src', imgSrc);
                        modal.find('#hfProfilePicture').val(imgSrc);



                        if ($("#uploadProfilePictureModal").find('.dz-image').length == 0) {
                            toastrInfo("Please select file to upload.");
                            return;
                        }


                        elDZ.processQueue();

                    });
                }
            });

        },
        modalEvents: function () {
            let _this = UpdateProfilePicture,
                modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
                _this.vars.saveCallback = e.relatedTarget.modalProps.saveCallback;
            });

            modal.on('shown.bs.modal', function (e) {

            });

            modal.on('hide.bs.modal', function (e) {
                _this.vars.saveCallback = null;

                if (_this.dropZone !== null) {
                    _this.dropZone.removeAllFiles();
                }
            });

        },
        getProfilePicture: async function () {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'get-profile-pic').replace('Controller', 'dashboard').replace('Area', 'home'),
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                            reject(res);
                        }
                    }
                );
            });
        },
        init() {
            UpdateProfilePicture.modalEvents();
            UpdateProfilePicture.dzInit();
        }
    }

    let SessionTimeOut = function () {
        var customSessionTimeout = $('#custom-session-timeout');
        var timeOut = function () {
            $.sessionTimeout({
                title: 'Session Timeout',
                message: 'Your session is about to expire.',
                keepAliveUrl: urlSetter.replace('Action', 'keepsessionalive').replace('Controller', 'dashboard').replace('Area', 'home'),
                redirUrl: '/home/dashboard/signout',
                logoutUrl: '/home/dashboard/signout',
                logoutButton: 'Sign Out',
                warnAfter: 600000, //10 minutes
                redirAfter: 720000, //12 minutes
                ignoreUserActivity: false,
                countdownMessage: 'You are about to be signed out in {timer} seconds.',
                countdownBar: true,
                onWarn: function (e) {
                    $.post(
                        urlSetter.replace('Action', 'checksessiontimeout').replace('Controller', 'dashboard').replace('Area', 'home'),
                        {},
                        function (response) {
                            if (response.session === "to-expire") {
                                customSessionTimeout.modal('show');
                                if (window.Notification && Notification.permission !== "denied") {
                                    Notification.requestPermission(function (status) {
                                        var n = new Notification('MAS Web', {
                                            body: 'You are about to be signed out',
                                            icon: '/path/to/icon.png' // optional
                                        });
                                    });
                                }
                            } else if (response.session === "expired") {
                                $('#btnSignOut').click();
                            }
                        }
                    );
                },
                onRedir: function () {
                    $.post(
                        urlSetter.replace('Action', 'checksignout').replace('Controller', 'dashboard').replace('Area', 'home'),
                        {},
                        function (response) {
                            if (response.session === "expired") {
                                window.location.replace("/home/dashboard/signout");
                            } else if (response.session === "active") {
                                customSessionTimeout.find('#session-timeout-dialog-keepalive').click();
                            }
                        }
                    );
                }
            });
        }

        return {
            //main function to initiate the module
            init: function () {
                timeOut();
            }
        };

    }();

    return {
        init() {
            UserProfile.init();
            StatisticsReport.init();
            ListOfHospitals.init();
            UpdateProfilePicture.init();
            SessionTimeOut.init();
        }
    }
}();


$(document).ready(() => {
    initHeartBeat(urlSetter.replace('Action', 'receiveheartbeat').replace('Controller', 'dashboard').replace('Area', 'home'));

    heartBeat();
    listenSync();

    session();

    Globals.init();

})