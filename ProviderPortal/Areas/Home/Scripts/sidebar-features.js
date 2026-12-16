let ImageErrorHandling = function () {

    // Error Event
    $('#headerProfilePic').on('error', e => {
        $('#headerProfilePic')
            .css('background-color', '#fff')
            .attr('src', "/Assets/Images/default_profile.png");
        $('#sidebarProfilePicture')
            .css('background-color', '#fff')
            .attr('src', "/Assets/Images/default_profile.png");
    });

    let imgSrc = $('meta[name="userinfo"]').attr('data-profile');

    $('#headerProfilePic, #sidebarProfilePicture').attr('src', imgSrc);

};

let UserFeatures = function () {

    let UploadSystemUserProfile = {
        modal: $('#uploadSystemUserProfileModal'),
        form: '#formUploadSystemUserProfileModal',
        dropZone: null,
        vars: {
            modalProps: null,
            userno: null,
            portaluploadroot: ''
        },
        modalInputs() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find(_this.form);

            let dropZone = function () {
                form.dropzone({
                    url: urlSetter.replace('Action', 'upload-photo').replace('Controller', 'sysusers').replace('Area', 'home'),
                    paramName: "file", // The name that will be used to transfer the file
                    maxFiles: 1,
                    maxFilesize: 5, // MB
                    addRemoveLinks: true,
                    autoProcessQueue: false,
                    acceptedFiles: 'image/*',
                    accept: function (file, done) {

                        done();
                    }, init: function () {
                        let elDZ = this;
                        _this.dropZone = elDZ;
                        this.on("addedfile", function () {
                            if (this.files[1] !== null) {
                                modal.find('.dz-message, .dz-success-mark, .dz-error-mark, .dz-size').hide();
                                //this.removeFile(this.files[0]);
                            }
                        }).on("removedfile", function () {
                            modal.find('.dz-message').show();
                        }).on("success", function (response, data) {
                            if (response.status === "success") {
                                if (data.hasOwnProperty('data')) {
                                    if (typeof _this.vars.modalProps.saveCallback == "function") {
                                        if (_this.vars.modalProps.state == "PICTURE") {
                                            toastrSuccess('Successfully uploaded Profile Picture');
                                            _this.vars.modalProps.saveCallback();
                                        } else if (_this.vars.modalProps.state == "USER") {

                                            /////////////
                                        }
                                    }
                                    modal.modal('hide');
                                } else {
                                    ApiErrorException(data);
                                }

                                unBlockUi(modal.find('.modal-body'));
                                elDZ.removeAllFiles();
                            }
                        }).on("processing", function (file) {

                            if (_this.vars.modalProps.state == "PICTURE") {
                                this.options.url = urlSetter.replace('Action', 'upload-photo').replace('Controller', 'sysusers').replace('Area', 'home');
                            }

                        }).on("sending", function (file, xhr, formData) {
                            formData.append("portaluploadroot", _this.vars.portaluploadroot);
                            formData.append("userno", _this.vars.userno);
                            blockUi(modal.find('.modal-body'), "Uploading...");
                        });

                        modal.find('#btnUploadUserProfile').on('click', function (e) {
                            e.preventDefault();

                            if (_this.vars.modalProps.state == "USER") {
                                let imgSrc = $("#uploadSystemUserProfileModal").find(".dz-image img").attr("src");
                                _this.vars.modalProps.saveCallback(imgSrc);
                                modal.modal("hide");
                            } else {

                                swal.fire({
                                    title: S_CONFIRMATION,
                                    text: 'Are you sure you want to upload Profile Picture?',
                                    type: 'question',
                                    showCancelButton: true,
                                    confirmButtonText: 'Yes',
                                    cancelButtonText: 'No',
                                    onOpen: function (swalElement) {
                                        $(document).one('keydown', swalElement, function (event) {
                                            switch (event.which) {
                                                case 13: // ENTER
                                                    event.preventDefault();
                                                    $(swalElement).find('button.swal2-confirm').trigger('click');
                                                    break;
                                                case 27: // ESCAPE
                                                    event.preventDefault();
                                                    $(swalElement).find('button.swal2-cancel').trigger('click');
                                                    break;
                                            }
                                        });
                                    }
                                }).then(function (result) {
                                    if (result.value) {
                                        elDZ.processQueue();
                                        window.location.href = window.location.href
                                        //$.getJSON(
                                        //    urlSetter.replace('Action', 'portal-settings').replace('Controller', 'common').replace('Area', 'framework'),
                                        //    function (response) {
                                        //        if (response.hasOwnProperty('data')) {
                                        //            _this.vars.portaluploadroot = response.data[0].portaluploadroot;
                                        //            elDZ.processQueue();
                                        //        } else {
                                        //            ApiErrorException(response);
                                        //        }
                                        //    }
                                        //).always(function () {
                                        //    // If request is either rejected or accepted
                                        //    // do something
                                        //}).fail(function () {

                                        //});
                                    }
                                });
                            }
                        });
                    }
                });
            }();
        },
        modalEvents() {
            let _this = this;
            let modal = _this.modal;

            modal.on('show.bs.modal', function (e) {

                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #uploadSystemUserProfileModal');
                    return;
                }

                try {
                    _this.vars.modalProps = e.relatedTarget.modalProps;
                    let state = _this.vars.modalProps.state;

                    if (state == "PICTURE") {
                        blockUi(modal, 'Loading...');

                        $.getJSON(
                            urlSetter.replace('Action', 'get').replace('Controller', 'sysusers').replace('Area', 'home'),
                            {},
                            function (response) {
                                _this.vars.userno = response.userno;
                            }
                        ).always(function () {
                            unBlockUi(modal);
                        });
                    } else if (state == "USER") {
                        if (_this.vars.modalProps.data != "") {
                            _this.vars.userno = _this.vars.modalProps.data.userno;
                        }
                    }
                }
                catch (err) {
                    debugError(err)
                }
            });

            modal.on('hidden.bs.modal', function (e) {
                if (_this.dropZone !== null) {
                    _this.dropZone.removeAllFiles();
                }
            });
        },
        hotkeys() {
            let _this = this;
            let modal = _this.modal;

            $(document).on('keydown', function (e) {
                if (modal.hasClass('show')) {
                    if (e.which == 119) {
                        modal.find('#btnUploadUserProfile').click();
                    }
                }
            });

            SetFormHotkey({
                modal: $('#uploadSystemUserProfileModal'),
                savebutton: modal.find('.modal-footer button[type="submit"]'),
                override: null,
            });
        },
        init() {
            UploadSystemUserProfile.modalEvents();
            UploadSystemUserProfile.modalInputs();
            UploadSystemUserProfile.hotkeys();
        }
    }

    let UpdatePassword = {
        modal: $("#modalChangeUserPassword"),
        vars: {
            validator: null,
            modalProps: null,
            userData: null,
            oldPasswordCorrect: false,
        },
        modalEvents() {
            let _this = UpdatePassword;
            let modal = UpdatePassword.modal;
            let form = modal.find("#formUpdatePassword");

            modal.on('show.bs.modal', e => {
                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #modalChangeUserPassword');
                    return;
                }

                try {
                    _this.vars.modalProps = e.relatedTarget.modalProps;
                    let state = _this.vars.modalProps.state;

                    if (state == "CURRENT") {
                        blockUi(modal.find('.modal-content'), 'Loading...');

                        $.getJSON(
                            urlSetter.replace('Action', 'get').replace('Controller', 'sysusers').replace('Area', 'home'),
                            {},
                            function (response) {
                                _this.vars.userData = response;
                                modal.find('#txtUserNo').val(response.userno);
                                modal.find('#txtUserCode').val(response.usercode);
                                modal.find('#txtUserName').val(response.username);
                                modal.find('.modal-header .modal-title').text("Changing Password of " + response.username);
                            }
                        ).always(function () {
                            unBlockUi(modal.find('.modal-content'));
                        });

                    } else {
                        modal.find('#txtUserNo').val(_this.vars.modalProps.data.userno);
                        modal.find('#txtUserCode').val(_this.vars.modalProps.data.usercode);
                        modal.find('#txtUserName').val(_this.vars.modalProps.data.username);

                        modal.find('.modal-header .modal-title').text("Changing Password of " + _this.vars.modalProps.data.username);
                    }
                }
                catch (err) {
                    debugError(err)
                }
            });

            modal.find("#btnSubmit").click(async function(e){

                let isPasswordCorrect = await _this.checkPassword();

                if (isPasswordCorrect.length > 0) {
                    _this.vars.oldPasswordCorrect = true;
                } 

                form.submit();
            });

            modal.on("hidden.bs.modal", e => {
                formUtil.resetSaveForm(modal.find("#formUpdatePassword"), _this.vars.validator);
            });
        },
        modalInputs() {
            let _this = UpdatePassword;
            let modal = UpdatePassword.modal;
            let form = modal.find("#formUpdatePassword");

            formUtil.defaultUi(form, modal, {
                firstInput: {
                    element: modal.find('#txtOldPassword'),
                    type: "input"
                }
            });

            modal.find(".la-eye").on("click", function () {
                $(this).closest(".pw-toggler").siblings(".pw-toggler1").removeClass("d-none");
                $(this).closest(".pw-toggler").addClass("d-none");
            });

            modal.find(".la-eye-slash").on("click", function () {
                $(this).closest(".pw-toggler1").siblings(".pw-toggler").removeClass("d-none");
                $(this).closest(".pw-toggler1").addClass("d-none");
            });

            modal.find("#eyeOldPassword").on("click", function () {
                modal.find("#txtOldPassword").attr("type", "text");
            });
            modal.find("#eyeSlashOldPassword").on("click", function () {
                modal.find("#txtOldPassword").attr("type", "password");
            });

            modal.find("#eyeNewPassword").on("click", function () {
                modal.find("#txtNewPassword").attr("type", "text");
            });
            modal.find("#eyeSlashNewPassword").on("click", function () {
                modal.find("#txtNewPassword").attr("type", "password");
            });

            modal.find("#eyeConfirmNewPassword").on("click", function () {
                modal.find("#txtConfirmPassword").attr("type", "text");
            });
            modal.find("#eyeSlashConfirmNewPassword").on("click", function () {
                modal.find("#txtConfirmPassword").attr("type", "password");
            });
            
        },
        validateAndSave() {
            let _this = UpdatePassword;
            let modal = UpdatePassword.modal;
            let form = modal.find("#formUpdatePassword");

            _this.vars.validator = form.validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    oldpassword: {
                        required: true
                    },
                    newpassword: {
                        required: true,
                        minlength: 8,
                        maxlength: 15,
                        alphanumeric_special: true
                    },
                    confirmpassword: {
                        required: true,
                        equalTo: '#formUpdatePassword #txtNewPassword'
                    }
                },
                messages: {
                    oldpassword: {
                        required: 'Please specify Old Password.',
                    },
                    newpassword: {
                        required: 'Please specify New Password.',
                        minlength: "Password must contain a minimum of 8 characters.",
                        maxlength: "Password must contain a maximum of 15 characters.",
                        alphanumeric_special: "Password must contain ONE lowercase letter, ONE uppercase letter, ONE number and ONE special character."
                    },
                    confirmpassword: {
                        required: 'Please Confirm your New Password.',
                        equalTo: 'Passwords do not match.'
                    }
                },
                submitHandler: function (form) {
                    blockUi($(form), 'Please wait...');

                    let postData = {
                        oldpassword: modal.find("#txtOldPassword").val(),
                        newpassword: modal.find("#txtNewPassword").val(),
                        oldPasswordCorrect: _this.vars.oldPasswordCorrect
                    }

                    $.ajax({
                        type: "post",
                        url: urlSetter.replace("Action", "update-password").replace("Controller", "sysusers").replace("Area", "home"),
                        data: postData,
                    }).done(function (res) {
                        if (res.hasOwnProperty("data")) {
                            modal.modal('hide');
                            toastrSuccess('Your password has been updated successfully.');
                        } else {
                            ApiErrorException(res);
                        }
                        unBlockUi($(form));
                    }).fail((res) => {
                        unBlockUi($(form));
                        ApiErrorException(res);
                    });
                }
            });
        },
        checkPassword() {
            let _this = UpdatePassword;
            let modal = _this.modal;

            return new Promise(async function (resolve, reject) {
              
                $.ajax({
                    type: "POST",
                    url: urlSetter.replace('Action', 'check-password').replace('Controller', 'sysusers').replace('Area', 'home'),
                    data: {
                        username: global_state.username,
                        password: modal.find("#txtOldPassword").val()
                    }
                }).done(function (res) {

                    if (res.hasOwnProperty('data')) {
                        resolve(res.data);
                    } else {
                        ApiErrorException(res);
                        reject(res);
                    }

                });

            });

        },
        init() {
            UpdatePassword.modalInputs();
            UpdatePassword.modalEvents();
            UpdatePassword.validateAndSave();
        }
    };

    let UpdateContactDetails = {
        modal: $("#modalChangeContactDetails"),
        vars: {
            validator: null
        },
        modalEvents() {
            let _this = UpdateContactDetails;
            let modal = UpdateContactDetails.modal;
            let form = modal.find("#formUpdateContactDetails");

            modal.one('show.bs.modal', e => {
                _this.validateAndSave();
            });

            modal.on('show.bs.modal', e => {
                _this.getCurrentContactDetails();
            });

            modal.one('shown.bs.modal', e => {
                formUtil.defaultUi(form, modal, {
                    firstInput: {
                        element: modal.find('#txtEmailAddress'),
                        type: "input"
                    }
                });
            });

            modal.find("#btnSubmit").click(() => {
                form.submit();
            });

        },
        getCurrentContactDetails() {
            let _this = UpdateContactDetails;
            let modal = UpdateContactDetails.modal;

            $.getJSON(
                urlSetter.replace('Action', 'get').replace('Controller', 'sysusers').replace('Area', 'home'),
                {},
                function (response) {
                    modal.find('#txtEmailAddress').val(response.emailadd);
                }
            ).always(function () {
                
            });
        },
        validateAndSave() {
            let _this = UpdateContactDetails;
            let modal = UpdateContactDetails.modal;
            let form = modal.find("#formUpdateContactDetails");

            _this.vars.validator = form.validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    emailaddress: {
                        required: true
                    },
                },
                submitHandler: function (form) {
                    blockUi($(form), 'Please wait...');
                    let postData = $(form).serialize() + '&' +
                        $.param({
                            userjournalList: function () {
                                let objReturn = [];
                                let username = $('h2.profile-user-name').html();
                                objReturn.push({
                                    'description': username + ' : Changed Email Address to ' + modal.find('#txtEmailAddress').val()
                                });

                                return JSON.stringify(objReturn);
                            },
                        });

                    $.ajax({
                        type: 'POST',
                        url: urlSetter.replace("Action", "update-contacts").replace("Controller", "sysusers").replace("Area", "home"),
                        data: postData
                    }).done(function (res) {
                        if (res.hasOwnProperty("data")) {

                            _this.vars.validator.resetForm();
                            modal.modal('hide');
                            toastrSuccess(res.data.message);

                            setTimeout(() => {
                                location.reload(true);
                            }, 1000);

                        }
                        else {
                            ApiErrorException(res);
                        }
                        unBlockUi($(form));
                    }).fail((res) => {
                        unBlockUi($(form));
                        ApiErrorException(res);
                    }).always((res) => {
                        unBlockUi($(form));
                    });
                }
            });
        },
        init() {

            this.modalEvents();
            //let _allow = _uc.includes("DET02");

            //if (_allow) {
            //    this.modalEvents();
            //} else {
            //    $('.kt-menu__item').find('a[href="#modalChangeContactDetails"]').attr('href', '#').removeAttr('data-toggle').on('click', e => {
            //        toastrError(ACCESSMESSAGE);
            //    });
            //}

        }
    };

    let Logout = {
        container: $('#kt_aside'),
        init() {
            this.container.find('#btnSignOut').on('click', function () {
                window.location.href = urlSetter.replace("Action", "signout").replace("Controller", "dashboard").replace("Area", "home");
            });
        }
    };

    return {
        init() {
            UpdatePassword.init();
            UpdateContactDetails.init();
            UploadSystemUserProfile.init();
            Logout.init();
        }
    };
}();

let SystemUsers = function () {

    const dropdowns = {
        department: function ($dropdown, defaultText = "All Department", defaultValue = "0") {
            return new Promise((resolve, reject) => {
                $.getJSON(
                    urlSetter.replace('Action', 'locations').replace('Controller', 'common').replace('Area', 'framework'),
                    { locationtype: 'DEPARTMENT' },
                    function (response) {
                        if (response.hasOwnProperty('data')) {
                            if (response.data.length === 0) {
                                //
                            } else {
                                $($dropdown).empty().append($('<option>', { value: defaultValue, text: defaultText }));
                                for (let k = 0; k < response.data.length; k++) {
                                    $($dropdown).append($('<option>', {
                                        value: response.data[k].locationcode,
                                        text: response.data[k].locationname.toCapitalCasing()
                                    }));
                                }

                                $($dropdown).selectpicker('refresh');
                            }
                            resolve(response.data);
                        }
                    }
                ).always(function () {

                });
            });
        }
    };

    let SystemUsersLedger = {
        modal: $("#modalSystemUsersLedger"),
        queryContainer: $('#searchSystemUsers'),
        modalEvents() {
            let _this = SystemUsersLedger;
            let modal = SystemUsersLedger.modal;

            $('.kt-menu__item').find('a[href="#modalSystemUsersLedger"]').on('click', e => {
                modal.modal('show');
            });

            modal.on('show.bs.modal', function () {
                if (_this.dt) {
                    _this.dt.reload();
                } else {
                    _this.dtSystemUsers();
                }

                _this.filterSystemUsers();
                _this.createUser();
            });

            modal.on('hide.bs.modal', function () {
                modal.find("#txtSystemUserName").val('');
                _this.filterDt();
            });
        },
        dt: null,
        dtSystemUsers() {
            let _this = SystemUsersLedger;
            let modal = SystemUsersLedger.modal;
            let dtContainer = function () {
                return $('#dtSystemUsers');
            };

            blockUi(dtContainer(), 'Loading...');

            _this.dt = dtContainer().KTDatatable({
                data: {
                    type: 'remote',
                    source: {
                        read: {
                            url: urlSetter.replace('Action', 'ledger').replace('Controller', 'sysusers').replace('Area', 'home')
                        }
                    },
                    pageSize: 20,
                    serverPaging: true,
                    serverFiltering: true,
                    serverSorting: true,
                },
                layout: dtOptions.layout({
                    height: $(window).height() - 200,
                    minHeight: $(window).height() * 0.5,
                    spinner: false
                }),
                toolbar: dt_toolbar,
                sortable: false,
                //pagination: true,
                rows: {
                    autoHide: false,
                    afterTemplate: function (row, data, index) {
                        $(row).find('img.kt-timeline__item-section-icon').on('error', function (e) {
                            $(this).addClass('profile-pic');
                            let elInitial = $(this).attr('alt');

                            //let arrStateNo = Math.floor(Math.random() * (7 - 0 + 1)) + 0;
                            let arrStateNo = KUtil.getRandomInt(0, 7);
                            let elStates = [
                                'success',
                                'brand',
                                'danger',
                                'accent',
                                'warning',
                                'metal',
                                'primary',
                                'info'];
                            let elState = elStates[arrStateNo];

                            $(this).replaceWith("<div class='kt-badge kt-badge--xl kt-badge--" + elState + "'>" + elInitial + "</div>");

                        });

                        let dp = $(row).find('[data-field="Options"]');

                        dt_rowtabindex({
                            row: row,
                            dropdowncells: [dp]
                        });

                        _this.ledgerEvents(row, data, index);
                    }
                },
                columns: [
                    {
                        field: 'Options',
                        title: '',
                        width: 40,
                        textAlign: 'center',
                        template: function (row) {
                            let activeOrInactive = row.statusname === "ACTIVE" ? `<a class="dropdown-item tag-as-inactive">Tag as Inactive User</a>` : `<a class="dropdown-item reactivate-user">Reactivate User</a>`;
                            let unlockUser = row.passwordlock ? `<a class="dropdown-item unlock-user">Unlock User</a>` : ``;

                            return `<div class="dropdown" data-toggle="tooltip" data-placement="top" title="Options">
                                <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md" data-toggle="dropdown">
                                    <i class="la la-ellipsis-h"></i>
                                </a>
                                <div class="custom dropdown-menu" style="z-index:10000;">
                                    <a class="dropdown-item change-user-password">Change User Password</a>
                                    <a class="dropdown-item reset-password">Reset User Password</a>
                                    <div class="dropdown-divider"></div>
                                    <a class="dropdown-item user-accessibility">User Accessibility</a>
                                    <a class="dropdown-item view-user-journal">View User Journal</a>
                                    <div class="dropdown-divider"></div>
                                    ${unlockUser}
                                    ${activeOrInactive}
                                </div>
                            </div>`;
                        }
                    },
                    {
                        field: 'edit',
                        title: '',
                        width: 40,
                        textAlign: 'center',
                        template: function () {
                            return `<a class="btn btn-sm btn-clean btn-icon btn-icon-md update-user" data-toggle="tooltip" data-placement="top" title="Change">
                                        <i class="la la-edit"></i>
                                    </a>`;
                        }
                    },
                    {
                        field: 'username',
                        title: 'User Name',
                        width: 200,
                        template: function (row) {
                            let sOutput = '';

                            let arrStateNo = 1;
                            let elStates = [
                                'success',
                                'brand',
                                'danger',
                                'accent',
                                'warning',
                                'metal',
                                'primary',
                                'info'];
                            let elState = elStates[arrStateNo];

                            let elUserImage = function () {
                                if (row.profileurl === '') {
                                    return "<div class='kt-badge kt-badge--xl kt-badge--" + elState + "' id='badge_" + row.userno + "'>" + row.username.substring(0, 1) + "</div>";
                                } else {
                                    return "<img alt='" + row.username.substring(0, 1) + "' src='" + row.profileurl + "' class='img' style='border-radius:50% !important; height:40px; width:40px; flex: none!important;'>";
                                    //return "<img alt='" + row.username.substring(0, 1) + "' src='" + row.profileurl + "' id='picture_" +  row.userno + "' class='kt-timeline__item-section-icon img'>";
                                }
                            };

                            //let imgEl = userImage();

                            //$(imgEl).on('error', function () {
                            //    console.log(row.username.substring(0, 1));
                            //});

                            //sOutput = '\
                            //    <div class="kt-user-card-v2 d-flex" style = "margin-top:3px;" >\
                            //        <div class="kt-user-card-v2__pic cursor-pointer" data-toggle="modal" data-target="#saveSystemUserModal" data-action="update" data-userno="' + row.userno + '" data-usercode="' + row.usercode + '">\
                            //            '+ elUserImage() + '\
                            //        </div>\
                            //        <div class="kt-user-card-v2__details">\
                            //            <span class="kt-user-card-v2__name">' + row.username.toUpperCase() + '</span> <br>\
                            //            <span class="kt-user-card-v2__email kt-link">' + row.departmentname + '</span>\
                            //        </div>\
                            //    </div>';

                            sOutput = '\
                                <div class="kt-user-card-v2 d-flex cursor-default" style = "margin-top:3px;" >\
                                    <div class="kt-user-card-v2__pic">\
                                        '+ elUserImage() + '\
                                    </div>\
                                    <div class="kt-user-card-v2__details">\
                                        <span class="kt-user-card-v2__name">' + row.username.toUpperCase() + '</span> <br>\
                                        <span class="kt-user-card-v2__email kt-link">' + row.departmentname + '</span>\
                                    </div>\
                                </div>';

                            return sOutput;
                        }
                    },
                    {
                        field: 'usercode',
                        title: 'User Code',
                        width: 80,
                    },
                    {
                        field: 'nickname',
                        title: 'Nick Name',
                        width: 90,
                        template: function (row) {
                            return row.nickname.toUpperCase();
                        }
                    },
                    {
                        field: 'statusname',
                        title: '<span class="text-dashed" data-toggle="tooltip" title="Status">S</span>',
                        width: 30,
                        textAlign: 'center',
                        template: function (row) {
                            switch (row.statusname) {
                                case "ACTIVE":
                                    return '<span class="badge badge-success badge-md text-white" style="width: 25px;" data-toggle="tooltip" title="Active">A</span>';
                                default:
                                    return '<span class="badge badge-danger badge-md text-white" style="width: 25px;" data-toggle="tooltip" title="Inactive">I</span>';
                            }
                        }
                    },
                    {
                        field: 'designation',
                        title: 'Designation',
                        width: 150,
                        textAlign: 'left',
                    },
                    {
                        field: 'emailadd',
                        title: 'Email Address',
                        width: 200,
                        template: function (row) {
                            return `<span class='normalcase'>${row.emailadd}</span>`;
                        }
                    },
                    {
                        field: 'mobileno',
                        title: 'Mobile No.',
                        width: 80,
                        textAlign: 'right'
                    },
                    {
                        field: 'datecreated',
                        title: 'Date Created',
                        width: 80,
                        textAlign: 'center',
                        template: function (row) {
                            return convertDateMMDDYYYY(row.datecreated);
                        }
                    },
                    {
                        field: 'inactivedate',
                        title: 'Date Inactive',
                        width: 80,
                        textAlign: 'center',
                        template: function (row) {
                            return convertDateMMDDYYYY(row.inactivedate);
                        }
                    },
                    //{
                    //    field: 'cashieruser',
                    //    title: 'Cashier User',
                    //    width: 80,
                    //    textAlign: 'left',
                    //    template: function (row) {
                    //        return '' // Return cashieruser if it's already applicable.
                    //    }
                    //},
                    {
                        field: 'lastaccess',
                        title: 'Last Access',
                        textAlign: 'center',
                        width: 70,
                        template: function (row) {

                            let date = function () {

                                if (row.lastaccess === "1900-01-01T00:00:00") {
                                    return '';
                                } else {
                                    return convertDateMMDDYYYY(row.lastaccess)
                                }
                            }

                            let time = function () {
                                if (row.lastaccess === "1900-01-01T00:00:00") {
                                    return '';
                                } else {
                                    return convertTimehhmmAA(row.lastaccess)
                                }
                            }

                            return `
                                        <div class="kt-user-card-v2 d-flex">
                                        <div class="kt-user-card-v2__details">
                                            <span class="kt-user-card-v2__name">${date()}</span>
                                            <span class="kt-user-card-v2__email">${time()}</span>
                                        </div>
                                        </div>
                                        `

                        }
                    }
                ]
            });

            _this.dt.on('kt-datatable--on-init', function () {
                //FocusOnLastRowOnModalHide({
                //    datatable: $('#dtSystemUsers'),
                //    modal: null,
                //    onLastCell: true,
                //    getDistinctProperty(row) {
                //        return $(row).data().obj.userno;
                //    }
                //});
            });

            _this.dt.on('kt-datatable--on-layout-updated', function () {
                unBlockUi(dtContainer());
            });

            _this.dt.on('kt-datatable--on-reloaded', function () {
                blockUi(dtContainer(), 'Loading...');
            });
        },
        ledgerEvents(row, data, index) {
            let _this = this;
            let username = $('h2.profile-user-name').html();

            $(row).find('td:first-child a.change-user-password').on('click', async function (e) {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD03' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    let modalChangeUserPassword = $('#modalChangeUserPassword');
                    modalChangeUserPassword.modal('show', {
                        modalProps: {
                            state: "USER",
                            data: data,
                            saveCallback: function () {
                                _this.dt.reload();
                            }
                        }
                    });
                }
            });

            $(row).find('td:first-child a.reset-password').on('click', async function (e) {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD04' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    swal.fire({
                        title: 'Confirmation',
                        text: "Are you sure you want to reset the password of this User?",
                        type: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Yes',
                        cancelButtonText: 'No',
                        reverseButtons: false
                    }).then(function (result) {
                        if (result.value) {
                            blockUi($('#dtSystemUsers'), 'Resetting Password...');

                            $.getJSON(
                                urlSetter.replace('Action', 'reset-password').replace('Controller', 'sysusers').replace('Area', 'home'),
                                {
                                    userno: data.userno,
                                    userjournalList: function () {
                                        let objReturn = [];

                                        objReturn.push({
                                            'description': username + ' : Reset User Password.'
                                        });

                                        return JSON.stringify(objReturn);
                                    }
                                },
                            ).done(function (data, textStatus, xhr) {
                                if (data.hasOwnProperty('data')) {
                                    toastrSuccess("Successfully reset User's Password");
                                    _this.dt.reload();
                                } else {
                                    if (data.hasOwnProperty('error') || data.hasOwnProperty('message')) {
                                        let errMsg = data.hasOwnProperty('status_code') ? data.status_code.reason : data.message;
                                        toastrError(errMsg);
                                    }
                                }
                            }).fail(function (data, textStatus, xhr) {
                                toastrError('Error: ' + data.msg);
                            }).always(function () {
                                unBlockUi($('#dtSystemUsers'));
                            });
                        }
                    });
                }
            });

            $(row).find('td:first-child a.user-accessibility').on('click', async function () {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD06' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    let updateModuleTemplateModal = $('#updateModuleTemplateModal');
                    updateModuleTemplateModal.modal('show', {
                        modalProps: {
                            data: data,
                            saveCallback: function () {
                                _this.dt.reload();
                            }
                        }
                    });
                }
            });

            $(row).find('td:first-child a.view-user-journal').on('click', async function () {
                let auditJournalModal = $('#auditJournalModal');
                auditJournalModal.modal('show', {
                    modalProps: {
                        action: 'users',
                        filter: true,
                        getData(e) {
                            return data;
                        },
                        customJournalTitle(data) {
                            return data.username;
                        },
                        ajaxParam(data) {
                            return {
                                userno: data.userno,
                                createdfrom: moment().subtract(1, 'days').format('MM/DD/YYYY'),
                                createdto: moment().format('MM/DD/YYYY'),
                                createdby: 0
                            }
                        }
                    }
                })
            });

            $(row).find('td:first-child a.unlock-user').on('click', function (e) {
                swal.fire({
                    title: 'Confirmation',
                    text: "Are you sure you want to Unlock User?",
                    type: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Yes',
                    cancelButtonText: 'No',
                    reverseButtons: false
                }).then(function (result) {
                    if (result.value) {
                        blockUi($('#dtSystemUsers'), 'Unlocking...');

                        $.getJSON(
                            urlSetter.replace('Action', 'unlock').replace('Controller', 'sysusers').replace('Area', 'home'),
                            {
                                userno: data.userno,
                                userjournalList: function () {
                                    let objReturn = []

                                    objReturn.push({
                                        'description': username + ' : Unlocked User Account.'
                                    });

                                    return JSON.stringify(objReturn);
                                }
                            },
                        ).done(function (data, textStatus, xhr) {
                            if (data.hasOwnProperty('data')) {
                                toastrSuccess('Successfully unlocked User');
                                _this.dt.reload();
                            } else {
                                if (data.hasOwnProperty('error') || data.hasOwnProperty('message')) {
                                    let errMsg = data.hasOwnProperty('status_code') ? data.status_code.reason : data.message;
                                    toastrError(errMsg);
                                }
                            }
                        }).fail(function (data, textStatus, xhr) {
                            toastrError('Error: ' + data.msg);
                        }).always(function () {
                            unBlockUi($('#dtSystemUsers'));
                        });
                    }
                });
            });

            $(row).find('td:first-child a.tag-as-inactive').on('click', async function (e) {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD05' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    swal.fire({
                        title: 'Confirmation',
                        text: "Are you sure you want to tag this User as Inactive?",
                        type: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Yes',
                        cancelButtonText: 'No',
                        reverseButtons: false
                    }).then(function (result) {
                        if (result.value) {
                            blockUi($('#dtSystemUsers'), 'Saving...');

                            $.getJSON(
                                urlSetter.replace('Action', 'tag-inactive').replace('Controller', 'sysusers').replace('Area', 'home'),
                                {
                                    userno: data.userno,
                                    userjournalList: function () {
                                        let objReturn = [];

                                        objReturn.push({
                                            'description': username + ' : Tagged ' + data.username + ' as Inactive.'
                                        });

                                        return JSON.stringify(objReturn);
                                    }
                                },
                            ).done(function (data, textStatus, xhr) {
                                if (data.hasOwnProperty('data')) {
                                    toastrSuccess('Successfully tagged User as Inactive');
                                    _this.dt.reload();
                                } else {
                                    if (data.hasOwnProperty('error') || data.hasOwnProperty('message')) {
                                        let errMsg = data.hasOwnProperty('status_code') ? data.status_code.reason : data.message;
                                        toastrError(errMsg);
                                    }
                                }
                            }).fail(function (data, textStatus, xhr) {
                                toastrError('Error: ' + data.msg);
                            }).always(function () {
                                unBlockUi($('#dtSystemUsers'));
                            });
                        }
                    });
                }
            });

            $(row).find('td:first-child a.reactivate-user').on('click', async function (e) {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD07' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    swal.fire({
                        title: 'Confirmation',
                        text: "Are you sure you want to tag this User as Active?",
                        type: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Yes',
                        cancelButtonText: 'No',
                        reverseButtons: false
                    }).then(function (result) {
                        if (result.value) {
                            blockUi($('#dtSystemUsers'), 'Saving...');

                            $.getJSON(
                                urlSetter.replace('Action', 'tag-active').replace('Controller', 'sysusers').replace('Area', 'home'),
                                {
                                    userno: data.userno,
                                    userjournalList: function () {
                                        let objReturn = [];

                                        objReturn.push({
                                            'description': username + ' : Tagged ' + data.username.toUpperCase() + ' as Active.'
                                        });

                                        return JSON.stringify(objReturn);
                                    }
                                },
                            ).done(function (data, textStatus, xhr) {
                                if (data.hasOwnProperty('data')) {
                                    toastrSuccess('Successfully tagged User as Active');
                                    _this.dt.reload();
                                } else {
                                    if (data.hasOwnProperty('error') || data.hasOwnProperty('message')) {
                                        let errMsg = data.hasOwnProperty('status_code') ? data.status_code.reason : data.message;
                                        toastrError(errMsg);
                                    }
                                }
                            }).fail(function (data, textStatus, xhr) {
                                toastrError('Error: ' + data.msg);
                            }).always(function () {
                                unBlockUi($('#dtSystemUsers'));
                            });
                        }
                    });
                }
            });

            $(row).find('td:nth-child(2) a.update-user').on('click', async function () {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD02' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    let createUpdateUserModal = $('#createUpdateUserModal');
                    createUpdateUserModal.modal('show', {
                        modalProps: {
                            state: "UPDATE",
                            data: data,
                            saveCallback: function () {
                                _this.dt.reload();
                            }
                        }
                    });
                }
            });
        },
        createUser() {
            let _this = this;
            let queryContainer = _this.queryContainer;

            queryContainer.find('#btnCreateSystemUser').on('click', async function (e) {
                const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD02' });
                if (uac.access === false) {
                    toastrError(uac.message);
                } else {
                    let createUpdateUserModal = $('#createUpdateUserModal');
                    createUpdateUserModal.modal('show', {
                        modalProps: {
                            state: "CREATE",
                            saveCallback: function (username, usercode) {
                                queryContainer.find("#txtSystemUserName").val(username);

                                if (_this.dt) {
                                    _this.dt.setDataSourceQuery({
                                        username: queryContainer.find("#txtSystemUserName").val(),
                                        usercode: usercode,
                                        status: queryContainer.find("#drpSystemUserStatus option:selected").val(),
                                        departmentno: queryContainer.find("#drpDepartment option:selected").val(),
                                        searchFilter: true
                                    });

                                    _this.dt.reload();
                                }
                            }
                        }
                    });
                }
            });
        },
        filterSystemUsers() {
            let _this = this;
            let queryContainer = _this.queryContainer;

            let dropdown = function () {
                dropdowns.department(queryContainer.find('#drpDepartment'), "All Department", "0");
            }();

            queryContainer.find('input[type="text"]').on('keydown', function (e) {
                if (e.which === 13) {
                    _this.filterDt();
                }
            });

            queryContainer.find('#btnResetSearch').on('click', function () {
                queryContainer.find('input[type="text"]').val('');
                queryContainer.find('select').selectpicker('val', 0).selectpicker('refresh');
                _this.filterDt();
            });

            queryContainer.find('select').on('change', function () {
                _this.filterDt();
            });
        },
        filterDt() {
            let _this = this;
            let queryContainer = _this.queryContainer;

            if (_this.dt) {
                _this.dt.setDataSourceQuery({
                    username: queryContainer.find("#txtSystemUserName").val(),
                    usercode: "",
                    status: queryContainer.find("#drpSystemUserStatus option:selected").val(),
                    departmentno: queryContainer.find("#drpDepartment option:selected").val(),
                    searchFilter: true
                });

                _this.dt.reload();
            }
        },
        init() {
            SystemUsersLedger.modalEvents();
        }
    };

    let CreateUpdateUser = {
        modal: $('#createUpdateUserModal'),
        form: $('#formCreateUpdateUser'),
        vars: {
            validator: null,
            modalProps: null,
            data: null,
            isLoaded: null,
            portaluploadroot: ''
        },
        modalInputs() {
            let _this = this;
            let modal = _this.modal;

            let dropdown = function () {
                dropdowns.department(modal.find('#drpDepartment'), "Select Department", "");
            };

            let inputmasks = function () {
                modal.find('#txtMobileNo').inputmask({ mask: imasks._MOBILE });
            }();

            let dropdownEvents = function () {
                modal.find('#drpDepartment').on('change', function (e) {
                    _this.vars.validator.element('#createUpdateUserModal #drpDepartment');
                });
            }();

            let checkboxEvents = function () {
                modal.find('#chckStrongPassword').on('change', function (e) {
                    //_this.vars.validator.element('#createUpdateUserModal #txtPassword');

                    if (_this.vars.modalProps.state == "CREATE") {
                        if (modal.find('#chckStrongPassword').is(':checked')) {
                            modal.find('#strongPassword').show();
                        }
                    }

                    if (modal.find('#chckStrongPassword').is(':checked')) {
                        modal.find('#strongPassword').show();
                    } else {
                        modal.find('#strongPassword').hide();
                    }
                });

            }();

            let textFieldEvents = function () {
                modal.find('#txtUserCode, #txtUserName').on('change', function (e) {
                    if (modal.find('#txtUserCode').val() !== "" && modal.find('#txtUserName').val() !== "" && _this.vars.modalProps.state == "CREATE") {
                        modal.find('#txtPassword').attr('readonly', false);
                    } else {
                        modal.find('#txtPassword').attr('readonly', true);
                    }
                });

                modal.find('#txtPassword').on('keydown change input', function (e) {
                    if (modal.find('#txtPassword').val() !== "") {
                        modal.find('#txtConfirmPassword').attr('readonly', false);
                    } else {
                        modal.find('#txtConfirmPassword').val('');
                        modal.find('#txtConfirmPassword').attr('readonly', true);
                    }
                });
            }();

            let buttonEvents = function () {
                //toggleShowPassword(
                //    modal.find('#btnShowPassword'),
                //    modal.find('#txtPassword')
                //);

                //toggleShowPassword(
                //    modal.find('#btnShowConfirmPassword'),
                //    modal.find('#txtConfirmPassword')
                //);


                modal.find('.close-modal').on('click', async function (e) {
                    let isValid = true;

                    modal.find('input[type="text"]').each(function () {
                        if ($(this).val().trim() != '') {
                            isValid = false;
                        }
                    });

                    //modal.find('select.bootstrap-select').each(function (i, el) {
                    //    if ($(this).val().trim() != '') {
                    //        isValid = false;
                    //    }
                    //});

                    if (isValid) {
                        modal.modal("hide");
                    } else {
                        let isConfirm = await swalConfirm("Are you sure you want to exit? All details entered will be lost.");

                        if (isConfirm) {
                            modal.modal("hide");
                        }
                    }

                });

                modal.find('#aUploadProfile').click(async function () {
                    let data = _this.vars.modalProps.data ? _this.vars.modalProps.data : "";
                    let uploadSystemUserProfile = $('#uploadSystemUserProfileModal');
                    uploadSystemUserProfile.modal('show', {
                        modalProps: {
                            state: "USER",
                            data: data,
                            saveCallback: function (profileurl) {
                                modal.find('#imgSystemUserProfile').attr('src', profileurl);
                                modal.find('#hiddenProfilePicture').val(profileurl);
                            }
                        }
                    });
                })

            }();
        },
        modalEvents() {
            let _this = this;
            let modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {

                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #createUpdateUserModal');
                    return;
                }

                try {

                    //let portalSettings = await _this.getPortalSettings();
                    //_this.vars.portaluploadroot = portalSettings.portaluploadroot;

                    _this.vars.modalProps = e.relatedTarget.modalProps;
                    let state = _this.vars.modalProps.state;

                    if (state == "CREATE") {

                        modal.find('.modal-title').html('Create User');

                        modal.find('#imgSystemUserProfile').attr('src', '/Assets/Images/default_profile.png');

                        modal.find('#chckStrongPassword').prop('checked', true);
                        modal.find('#chckActiveUser').prop('checked', true);

                        modal.find('#txtUserCode').prop('readonly', false);
                        modal.find('#strongPassword').show();
                        modal.find('#passwordContainer').show();

                    } else if (state == "UPDATE") {

                        modal.find('#passwordContainer').hide();
                        _this.fillUpData(_this.vars.modalProps.data);

                    } else if (state == "UPDATE CURRENT") {
                        modal.find('.modal-title').html('Update User');

                        modal.find('#txtUserCode').prop('readonly', true);

                        if (!_this.vars.isLoaded) {
                            _this.vars.isLoaded = true;
                        } else {

                            _this.vars.data = await _this.getUserProfile();
                            _this.fillUpData(_this.vars.data);
                        }
                        modal.find('#passwordContainer').hide();
                    }

                    modal.find('#txtPassword').prop('readonly', true);
                    modal.find('#txtConfirmPassword').prop('readonly', true);

                    dropdowns.department(modal.find('#drpDepartment'), "Select Department", ""); //TRANSFER THIS TO MODAL INPUTS

                }
                catch (err) {
                    debugError(err)
                }
            });

            modal.on('shown.bs.modal', async function (e) {

            })

            modal.on('hide.bs.modal', function (e) {
                _this.resetForm();
                _this.vars.validator.resetForm();
            });
        },
        fillUpData(data) {
            let _this = CreateUpdateUser;
            let modal = _this.modal;

            fillup_form({
                data: data,
                container: modal,
                disablefields: false,
                values: [
                    {
                        element: 'modalTitle',
                        elementtpye: 'label',
                        data: 'Update User',
                        datatype: ''
                    },
                    {
                        element: 'hiddenUserNo',
                        elementtpye: 'text',
                        data: data.userno,
                        datatype: 'text'
                    },
                    {
                        element: 'txtUserCode',
                        elementtpye: 'text',
                        data: data.usercode,
                        datatype: 'text'
                    },
                    {
                        element: 'txtNickName',
                        elementtpye: 'text',
                        data: data.nickname,
                        datatype: 'text'
                    },
                    {
                        element: 'txtUserName',
                        elementtpye: 'text',
                        data: data.username,
                        datatype: 'text'
                    },
                    {
                        element: 'txtDepartment',
                        elementtpye: 'text',
                        data: data.departmentname,
                        datatype: 'text'
                    },
                    {
                        element: 'txtDesignation',
                        elementtpye: 'text',
                        data: data.designation,
                        datatype: 'text'
                    },
                    {
                        element: 'txtEmailAdd',
                        elementtpye: 'text',
                        data: data.emailadd,
                        datatype: 'text'
                    },
                    {
                        element: 'txtMobileNo',
                        elementtpye: 'text',
                        data: data.mobileno,
                        datatype: 'text'
                    },
                ]
            });


            modal.find('#chckStrongPassword').prop('checked', _this.vars.modalProps.data.strongpassword).change();
            modal.find('#chckActiveUser').prop('checked', _this.vars.modalProps.data.activeuser);
            modal.find('#chckCashier').prop('checked', _this.vars.modalProps.data.cashier);
            modal.find('#chckMLOUser').prop('checked', _this.vars.modalProps.data.mlouser);


            if (data.profileurl) {
                modal.find('#imgSystemUserProfile').attr('src', data.profileurl);
            } else {
                modal.find('#imgSystemUserProfile').attr('src', '/Assets/Images/default_profile.png');
            }

        },
        getUserProfile() {
            return new Promise(resolve => {
                $.getJSON(
                    urlSetter.replace('Action', 'gentables').replace('Controller', 'common').replace('Area', 'framework'),
                    { tablename: 'PAYMENT METHOD DETAILS' },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data)
                        } else {
                            ApiErrorException(res);
                        }
                    }
                );
            });
        },
        getPortalSettings() {
            return new Promise(resolve => {
                $.getJSON(
                    urlSetter.replace('Action', 'portal-settings').replace('Controller', 'common').replace('Area', 'framework'),
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data[0])
                        } else {
                            ApiErrorException(res);
                        }
                    }
                );
            });
        },
        resetForm() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find(_this.form);

            formUtil.resetSaveForm(form, _this.vars.validator);
        },
        validateAndSave() {
            let _this = CreateUpdateUser;
            let modal = _this.modal;
            let form = _this.form;

            jQuery.validator.addMethod("strongPassword", function (value, element) {

                if (_this.modal.find('#chckStrongPassword').is(':checked') && _this.vars.modalProps.state == "CREATE") {
                    if (rule_one(value) && rule_two(value) && rule_three(value) && rule_four(value) && rule_five(value)) {
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    return true;
                }

                function rule_one(string) {
                    // 8 or more characters

                    if (string.length >= 8) {
                        return true;
                    }
                    else {
                        return false;
                    }
                }
                function rule_two(string) {
                    //Should not contain part of the User Name or User Code
                    string = string.toLowerCase();
                    let sChar1 = modal.find('#txtUserCode').val().toLowerCase();
                    let sChar2 = modal.find('#txtUserName').val().toLowerCase();

                    if (string.includes(sChar1) || string.includes(sChar2)) {
                        return false;
                    } else {
                        return true;
                    }
                }
                function rule_three(string) {
                    let elUpper = /[A-Z]/;
                    let elLower = /[a-z]/;

                    if (elUpper.test(string) && elLower.test(string)) {
                        return true;
                    } else {
                        return false;
                    }

                    return true;
                }
                function rule_four(string) {
                    // Should be a combination of Alpha, Numeric and Special characters
                    let objAlphaChars = /^[a-zA-Z\W\d]*$/;
                    let objSpecialChars = /[ !@#$%^&*()_+\-=\[\]{};':"\|,.<>\?]/;
                    let objNumericChars = /\d/;

                    if (objAlphaChars.test(string) && objSpecialChars.test(string) && objNumericChars.test(string)) {
                        return true;
                    } else {
                        return false;
                    }

                }
                function rule_five(string) {
                    // Should not contain any of the following characters: ~`-=\;""''+,.?/ or a space

                    let objSpecialChars = /[=;\\~`"'\-\+,\.?\/\s]/;

                    if (objSpecialChars.test(string)) {
                        return false;
                    } else {
                        return true;
                    }
                }

            });

            function returnUserNameValue() {
                return modal.find('#txtUserName').val();
            }

            function returnPasswordValue() {
                return modal.find('#txtPassword').val();
            }

            _this.vars.validator = form.validate({
                debug: false,
                ignore: '.ignore-save',
                errorElement: 'small',
                errorClass: 'border-danger text-danger',
                rules: {
                    usercode: {
                        required: true
                    }, nickname: {
                        required: true
                    }, username: {
                        required: true
                    }, department: {
                        required: true
                    }, designation: {
                        required: true
                    }, emailadd: {
                        required: true
                    },
                    userpass: {
                        required: function (element) {
                            return _this.vars.modalProps.state == "CREATE";
                        },
                        minlength: function (element) {
                            if (_this.modal.find('#chckStrongPassword').is(':checked') && _this.vars.modalProps.state == "CREATE") {
                                return 8;
                            }
                        },
                        strongPassword: function (element) {
                            return true;
                        },
                        notEqualTo: returnUserNameValue
                    },
                    confirmuserpass: {
                        required: function (element) {
                            return _this.vars.modalProps.state == "CREATE";
                        },
                        sameWith: returnPasswordValue
                    }
                },
                messages: {
                    usercode: {
                        required: "Please specify User Code."
                    },
                    nickname: {
                        required: "Please specify Nick Name."
                    },
                    username: {
                        required: "Please specify User Name."
                    },
                    department: {
                        required: "Please specify Department."
                    },
                    designation: {
                        required: "Please specify Designation."
                    },
                    emailadd: {
                        required: "Please specify Email Address"
                    }, userpass: {
                        required: "Please specify Password.",
                        minlength: "Password should be at least 8 characters.",
                        strongPassword: "Please enter a strong password.",
                        notEqualTo: "Password should not be the same as the Username."
                    },
                    confirmuserpass: {
                        required: "Please confirm Password.",
                        sameWith: "Password Mismatched. User Password value must be identical with the Confirm Password Value."
                    }
                },
                errorPlacement: function (error, el) {

                    let iName = el.attr("name");

                    if (iName === "departmentno") {
                        $(el).parents(".form-group").append(error);
                        $(el).next('button').addClass('border-danger');
                    }
                    else if (iName === "verifysavesetup") {
                        swal(
                            'Ooops!',
                            'Please verify your setup information.',
                            'warning'
                        );
                    }
                    else if (iName === "userpass" || iName === "confirmuserpass") {
                        $(el).parents(".form-group").append(error);
                    }
                    else {
                        error.insertAfter(el);
                    }
                },
                unhighlight: function (element) {
                    element = modal.find(element);
                    let n = element.attr("name");

                    if (n === "departmentno") {
                        element.next().removeClass('border-danger');
                    } else {
                        element.removeClass('border-danger text-danger');
                    }
                },
                submitHandler: function (form) {
                    continueSave();
                }
            });

            function continueSave() {
                swal.fire({
                    title: S_CONFIRMATION,
                    text: _this.vars.modalProps.state == "CREATE" ? 'Are you sure you want to Create User?' : 'Are you sure you want to Update User?',
                    type: 'question',
                    showCancelButton: true,
                    confirmButtonText: 'Yes',
                    cancelButtonText: 'No',
                    onOpen: function (swalElement) {
                        $(document).one('keydown', swalElement, function (event) {
                            switch (event.which) {
                                case 13: // ENTER
                                    event.preventDefault();
                                    $(swalElement).find('button.swal2-confirm').trigger('click');
                                    break;
                                case 27: // ESCAPE
                                    event.preventDefault();
                                    $(swalElement).find('button.swal2-cancel').trigger('click');
                                    break;
                            }
                        });
                    }
                }).then(function (result) {
                    if (result.value) {
                        blockUi(form, 'Saving...');
                        let sUserName = $(form).find("#txtUserName").val();
                        let username = $('h2.profile-user-name').html();
                        let userCode = $(form).find("#txtUserCode").val();
                        let postData = $(form).serialize() + '&' +
                            $.param({
                                savetype: _this.vars.modalProps.state,
                                portaluploadroot: _this.vars.portaluploadroot,
                                userjournalList: function () {
                                    let objReturn = [];

                                    if (_this.vars.modalProps.state == 'UPDATE') {
                                        if (_this.vars.modalProps.data.departmentname !== $(form).find('#txtDepartment').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed Department from ' + _this.vars.modalProps.data.departmentname + ' to ' + $(form).find('#txtDepartment').val()
                                            });
                                        }

                                        if (_this.vars.modalProps.data.designation !== $(form).find('#txtDesignation').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed Designation from ' + _this.vars.modalProps.data.designation + ' to ' + $(form).find('#txtDesignation').val()
                                            });
                                        }

                                        if (_this.vars.modalProps.data.usercode !== $(form).find('#txtUserCode').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed User Code from ' + _this.vars.modalProps.data.usercode + ' to ' + $(form).find('#txtUserCode').val()
                                            });
                                        }

                                        if (_this.vars.modalProps.data.nickname !== $(form).find('#txtNickName').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed Nick Name from ' + _this.vars.modalProps.data.nickname + ' to ' + $(form).find('#txtNickName').val()
                                            });
                                        }

                                        if (_this.vars.modalProps.data.username !== $(form).find('#txtUserName').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed User Name from ' + _this.vars.modalProps.data.username + ' to ' + $(form).find('#txtUserName').val()
                                            });
                                        }

                                        if (_this.vars.modalProps.data.emailadd !== $(form).find('#txtEmailAdd').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed Email Address from ' + _this.vars.modalProps.data.emailadd + ' to ' + $(form).find('#txtEmailAdd').val()
                                            });
                                        }

                                        if (_this.vars.modalProps.data.mobileno !== $(form).find('#txtMobileNo').val()) {
                                            objReturn.push({
                                                'description': username + ' : Changed Mobile No. from ' + (_this.vars.modalProps.data.mobileno.trim() == '' ? 'None' : _this.vars.modalProps.data.mobileno) + ' to ' + ($(form).find('#txtMobileNo').val().trim() == '' ? 'None' : $(form).find('#txtMobileNo').val())
                                            });
                                        }
                                    }
                                    return JSON.stringify(objReturn);
                                },
                                activeuser: modal.find("#chckActiveUser").prop('checked'),
                                strongpassword: modal.find("#chckStrongPassword").prop('checked'),
                                mlouser: modal.find("#chckMLOUser").prop('checked'),
                                cashier: modal.find("#chckCashier").prop('checked'),
                            });

                        $.ajax({
                            type: "POST",
                            url: urlSetter.replace('Action', 'save').replace('Controller', 'sysusers').replace('Area', 'home'),
                            data: postData
                        }).done(function (data, textStatus, xhr) {
                            if (data.hasOwnProperty('data')) {
                                toastrSuccess(_this.vars.modalProps.state == "CREATE" ? 'Successfully saved the User' : 'Successfully updated the User');
                                //if (typeof _this.vars.modalProps.saveCallback == "function") {
                                //    if (_this.vars.modalProps.state == "CREATE") {
                                //        _this.vars.modalProps.saveCallback(modal.find('#txtUserName').val());
                                //    } else {
                                //        _this.vars.modalProps.saveCallback(sUserName);
                                //    }
                                //}

                                if (typeof _this.vars.modalProps.saveCallback == "function") {
                                    _this.vars.modalProps.saveCallback(sUserName, userCode);
                                }

                                modal.modal('hide');
                            } else {
                                ApiErrorException(data);
                            }
                        }).fail(function (data, textStatus, xhr) {
                            ApiErrorException(data);
                        }).always(function (data, textStatus, xhr) {
                            unBlockUi(form);
                        });
                    }
                });

            }

        },
        hotkeys() {
            let _this = this;
            let modal = _this.modal;

            SetFormHotkey({
                modal: $('#createUpdateUserModal'),
                firstinput: modal.find('#txtUserCode'),
                savebutton: modal.find('.modal-footer button[type="submit"]'),
                override: null,
            });
        },
        init() {
            CreateUpdateUser.modalInputs();
            CreateUpdateUser.modalEvents();
            CreateUpdateUser.validateAndSave();
            CreateUpdateUser.hotkeys();
        }
    };

    let UpdateModuleTemplate = {
        modal: $('#updateModuleTemplateModal'),
        vars: {
            modalProps: null,
            changedFeatures: {

            }
        },
        initialState(data) {
            let _this = this

            try {
                $.getJSON(
                    urlSetter.replace('Action', 'user-module-name').replace('Controller', 'sysusers').replace('Area', 'home'))
                    .then(async function (res) {

                        if (res.hasOwnProperty('data')) {
                            let modules = res.data;

                            for (let x in modules) {

                                let param = function () {
                                    return {
                                        userno: data.userno,
                                        modulecode: modules[x].modulecode
                                    };
                                }

                                await $.getJSON(
                                    urlSetter.replace('Action', 'user-module-feature').replace('Controller', 'sysusers').replace('Area', 'home'),
                                    param())
                                    .then(function (res) {

                                        if (res.hasOwnProperty('data')) {
                                            if (res.data.length !== 0) {
                                                for (let i = 0; i < res.data.length; i++) {
                                                    if (res.data[i].rowmarker) {
                                                        let newData = JSON.parse(JSON.stringify(res.data[i]));
                                                        if (!_this.vars.changedFeatures[res.data[i].modulecode]) {
                                                            _this.vars.changedFeatures[res.data[i].modulecode] = {};
                                                        }

                                                        _this.vars.changedFeatures[res.data[i].modulecode][res.data[i].moduleno] = newData;

                                                        console.log(_this.vars.changedFeatures);
                                                    }
                                                }
                                            }
                                        }
                                    });
                            }

                        }

                    });

                return true;
            }
            catch (exc) {
                throw new Error(exc);
            }
        },
        modalEvents() {
            const _this = this
            const modal = this.modal;

            modal.on('show.bs.modal', function (e) {
                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #updateModuleTemplateModal');
                    return;
                }

                try {
                    _this.vars.modalProps = e.relatedTarget.modalProps;
                    let data = _this.vars.modalProps.data;

                    _this.initialState(data);
                    _this.getModulesAndFeatures(data);
                }
                catch (err) {
                    debugError(err)
                }
            });

            modal.on('hidden.bs.modal', e => {
                _this.vars = {
                    modalProps: null,
                    changedFeatures: {}
                };
            });
        },
        modalInputs() {
            let _this = this;
            let modal = _this.modal;

            let checkboxEvents = function () {
                modal.find('#btnUserFeatureMarkAll').click(e => {
                    $("#moduleFeatureContainer").find('*li').removeClass("selected");
                    $("#moduleFeatureContainer").find('li[data-index="0"]').addClass("selected");
                    modal.find('#moduleFeatureContainer input[type=checkbox]').prop('checked', true)
                        .change();


                });

                modal.find('#btnUserFeatureClearMarker').click(e => {
                    modal.find('#moduleFeatureContainer input[type=checkbox]').prop('checked', false)
                        .change();
                });
            }();
        },
        getModulesAndFeatures(data) {
            const _this = this
            const modal = this.modal;

            modal.find('#moduleNameContainer').ListGroup({
                ajax: {
                    url: urlSetter.replace('Action', 'user-module-name').replace('Controller', 'sysusers').replace('Area', 'home'),
                    type: 'get',
                    params: {

                    },
                    map: function (res) {
                        if (res.hasOwnProperty('data')) {
                            return res.data;
                        } else {
                            ApiErrorException(res);
                        }
                    }
                },
                listData: {
                    hasCheckbox: false,
                    text: "modulename"
                    //beforeTemplate(row, data) { },

                    //attributes: [], // array list of data-attributes to be attached to row ----> data-*keyname*
                },
                afterDraw: function () {
                    modal.find('#moduleNameContainer li:first').click();
                    modal.find('#moduleNameContainer li:first').focus();
                },
                onClickRow: getFeatures
            });

            function getFeatures(rowData, rowEl) {

                let param = function () {
                    if (_this.vars.modalProps.state == "TEMPLATE") {
                        return {
                            tempno: data.tempno,
                            modulecode: rowData.modulecode
                        };
                    } else {
                        return {
                            userno: data.userno,
                            modulecode: rowData.modulecode
                        };
                    }
                }

                modal.find('#moduleFeatureContainer').ListGroup({
                    ajax: {
                        url: urlSetter.replace('Action', 'user-module-feature').replace('Controller', 'sysusers').replace('Area', 'home'),
                        type: 'get',
                        params: param(),
                        map: function (res) {
                            if (res.hasOwnProperty('data')) {
                                // SKIP UAC FOR NON-EXISTING FEATURES HERE
                                for (let i = 0; i < res.data.length; i++) {
                                    switch (res.data[i].modulecode) {
                                        case 'CORPORATE':
                                            if (res.data[i].restrictioncode === 'CORP049') {
                                                res.data.splice(i, 1);
                                            }
                                            break;
                                    }
                                }

                                //check if changed 
                                if (_this.vars.changedFeatures.hasOwnProperty(rowData.modulecode)) {
                                    let objChangeFeature = _this.vars.changedFeatures[rowData.modulecode];
                                    for (let feature of res.data) {
                                        if (objChangeFeature.hasOwnProperty(feature.moduleno)) {
                                            feature.rowmarker = objChangeFeature[feature.moduleno].rowmarker;
                                        }
                                    }

                                }

                                return res.data;

                            } else {
                                ApiErrorException(res);
                            }
                        }
                    },
                    listData: {
                        hasCheckbox: true,
                        text: "restrictionname", // Key Value of title text
                        afterTemplate(row, data) {
                            $(row).find('input[type=checkbox]').prop('checked', data.rowmarker);
                        }
                    },
                    onCheckboxChange(cbInput, data, row) {
                        let newData = JSON.parse(JSON.stringify(data));
                        newData.rowmarker = cbInput.prop('checked');
                        if (!_this.vars.changedFeatures[data.modulecode]) {
                            _this.vars.changedFeatures[data.modulecode] = {};
                        }

                        _this.vars.changedFeatures[data.modulecode][data.moduleno] = newData;

                        console.log(_this.vars.changedFeatures);
                    }
                });
            }

        },
        validationAndSave() {
            const _this = this
            const modal = this.modal;

            modal.find('#btnSubmit').click(e => {
                if (Object.keys(_this.vars.changedFeatures).length == 0) {
                    toastrInfo("No changes was made with this module access");
                    return;
                }

                swal.fire({
                    title: S_CONFIRMATION,
                    text: 'Are you sure you want to save changes on the Module Access of this user?',
                    type: 'question',
                    showCancelButton: true,
                    confirmButtonText: 'Yes',
                    cancelButtonText: 'No',
                    onOpen: function (swalElement) {
                        $(document).one('keydown', swalElement, function (event) {
                            switch (event.which) {
                                case 13: // ENTER
                                    event.preventDefault();
                                    $(swalElement).find('button.swal2-confirm').trigger('click');
                                    break;
                                case 27: // ESCAPE
                                    event.preventDefault();
                                    $(swalElement).find('button.swal2-cancel').trigger('click');
                                    break;
                            }
                        });
                    }
                }).then(function (result) {
                    if (result.value) {
                        blockUi(modal.find('.modal-content'), 'Saving...');

                        $.ajax({
                            type: "post",
                            url: urlSetter.replace('Action', 'update/useraccess/module').replace('Controller', 'sysusers').replace('Area', 'home'),
                            data: {
                                userno: _this.vars.modalProps.data.userno,
                                userfeatureaccesslist: getAccessFeaturesJson()
                            }
                        }).done(function (res, textStatus, xhr) {
                            if (res.hasOwnProperty('data')) {
                                toastrSuccess("Successfully updated User's Module Accessibility");
                                if (typeof _this.vars.modalProps.saveCallback == "function") {
                                    _this.vars.modalProps.saveCallback();
                                }

                                modal.modal('hide');

                            } else {
                                ApiErrorException(res);
                            }
                        }).fail(function (data, textStatus, xhr) {
                            ApiErrorException(res);
                        }).always(function (data, textStatus, xhr) {
                            unBlockUi(modal.find('.modal-content'));
                        });
                    }
                });
            });

            function getAccessFeaturesJson() {
                let tempArray = [];

                for (let i in _this.vars.changedFeatures) {
                    let module = _this.vars.changedFeatures[i];
                    for (let o in module) {
                        let feature = module[o];
                        tempArray.push({
                            detno: feature.detno,
                            userno: _this.vars.modalProps.data.userno,
                            moduleno: feature.moduleno,
                            modulecode: feature.modulecode,
                            restrictioncode: feature.restrictioncode,
                            parentmodule: feature.parentmodule,
                            accessfeature: feature.rowmarker
                        });
                    }
                }

                return JSON.stringify(tempArray);
            }

        },
        hotkeys() {
            const modal = this.modal;

            SetFormHotkey({
                modal: modal,
                savebutton: modal.find('#btnUserSaveModuleDetails'),
                override: null,
            });
        },
        init() {
            UpdateModuleTemplate.modalEvents();
            UpdateModuleTemplate.modalInputs();
            UpdateModuleTemplate.validationAndSave();
            UpdateModuleTemplate.hotkeys();
        }
    };

    let SideBarUserAccess = {
        anchor: $('#kt_aside'),
        events: function () {
            let _this = this;
            let anchor = _this.anchor;

            if (parseInt(global_state.usertype) != 1) {
                anchor.find('#btnSwornStatement').hide();
            }
            else {
                anchor.find('#btnSwornStatement').show();
            }

            anchor.find('#btnUserProfile').on('click', async function (e) {
                e.stopImmediatePropagation();
                $('#userProfileModal').modal('show');
            });

            anchor.find('#btnListOfHospitals').on('click', async function (e) {
                e.stopImmediatePropagation();

                $('#listOfHospitalsModal').modal('show', {
                    modalProps: {
                        state: "sidebar",
                    }
                });
            });

            anchor.find('#btnChangeProfilePicture').on('click', async (e) => {
                $('#uploadProfilePictureModal').modal('show', {
                    modalProps: {
                        saveCallback: function (picURL) {

                            $('#headerProfilePic').remove();
                            $('#sidebarProfilePicture').remove();

                            $('.kt-aside--on').removeClass('kt-aside--on');

                            let templateHeader = (e => {
                                return `<img src="${picURL}" id="headerProfilePic" alt="Profile Picture">`
                            });

                            let templateSidebar = (e => {
                                return `<img src="${picURL}" id="sidebarProfilePicture" alt="Profile Picture">`
                            });

                            $('.profile-pic-container').append(templateHeader());
                            $('.aside-picture').append(templateSidebar());

                            setTimeout((e => {
                                document.location.reload(true);
                            }), 1000);
                        }
                    }
                });
            });

            anchor.find('#btnChangePassword').on('click', async (e) => {
                $('#modalChangeUserPassword').modal('show', {
                    modalProps: {
                        state: "CURRENT",
                    }
                });
               
            });

            //anchor.find('#btnSystemUsers').on('click', async function () {
            //    const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UTILITY', restrictioncode: 'MOD01' });
            //    if (uac.access === false) {
            //        toastrError(uac.message);
            //    } else {
            //        $('#modalSystemUsersLedger').modal('show');
            //    }
            //});

          

            //anchor.find('#btnChangeEmail').on('click', async function () {
            //    const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'REFERENCES', restrictioncode: 'MOD02' });
            //    if (uac.access === false) {
            //        toastrError(uac.message);
            //    } else {
            //        $('#modalChangeContactDetails').modal('show');
            //    }
            //});

            

            

            
        },
        init: function () {

            if (global_state.usertype == 1) {
                $(".provider-list").removeClass("d-none");
            } else {
                $(".provider-list").addClass("d-none");
            }

            this.events();
        }
    };

    return {
        init() {
            SystemUsersLedger.init();
            CreateUpdateUser.init();
            UpdateModuleTemplate.init();
            SideBarUserAccess.init();
        }
    };
}();

$(document).ready(function () {
    ImageErrorHandling();
    UserFeatures.init();
    SystemUsers.init();
});