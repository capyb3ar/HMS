let LoaInquiryLedger = function () {

    let Ledger = {
        queryContainer: $('#queryLoaInquiryLedger'),
        vars: {
            dt: null,
        },
        querySource() {
            let _this = Ledger;
            let container = _this.queryContainer

            if (container.find("#txtNameLoaNo").val().match(".*\\d.*")) {
                return {
                    loano: container.find("#txtNameLoaNo").val(),
                }
               
            } else {
                return {
                    searchkey: container.find("#txtNameLoaNo").val(),
                }
            }
        },
        tabEvents() {
            let _this = Ledger;

            if ($('#headerTabButtons').length == 0) {
                return;
            }

            $('#headerTabButtons').find('a[data-target="#tabLoaInquiry"]')
                .on('show.bs.tab', (e) => {
                    if ($('#tabContentDashboard').find('#tabLoaInquiry').prop('data') !== undefined) {
                        $('#tabContentDashboard').find('#tabLoaInquiry').removeProp('data');
                    }
                }).on('shown.bs.tab', (e) => {
                    $('.content-body').scrollTop(0);
                    $('.modal-backdrop fade show').remove();

                    if (!_this.vars.dt) {
                        _this.dtLoaInquiry();
                    }
                    else {
                        if ($('#dtLoaInquiry').prop('isKDatatable')) {
                            localStorage.clear();

                            let paging = _this.vars.dt.getDataSourceParam("pagination");
                            paging.page = 1;

                            _this.vars.dt.setDataSourceParam("pagination", paging);

                            $('#dtLoaInquiry').KTDatatable().destroy();
                            let querySource = {
                                ..._this.querySource()
                            }
                            _this.dtLoaInquiry(querySource);
                        }
                    }

                });
        },
        dtLoaInquiry() {
            let _this = Ledger;
            let container = this.queryContainer;
            let dtContainer = function () {
                return $('#dtLoaInquiry');
            }

            blockUi(dtContainer());

            let datatable = function () {
                if (dtContainer().length === 0) {
                    return;
                }
                let sAction = "";

                if (container.find("#txtNameLoaNo").val().match(".*\\d.*")) {
                    sAction = "loainquiryledger-loano";

                } else {
                    sAction = "loainquiryledger-name";
                }

                _this.vars.dt = dtContainer().KTDatatable({
                    data: {
                        type: 'remote',
                        source: {
                            read: {
                                url: urlSetter.replace('Action', sAction).replace('Controller', 'loa-inquiry-ledger').replace('Area', 'loainquiry'),
                                params: _this.querySource(),
                                map: function (raw) {
                                    return raw.data;
                                }
                            }
                        },
                        pageSize: 20,
                        serverPaging: true,
                        serverFiltering: true,
                        serverSorting: false
                    },
                    layout: dtOptions.layout({
                        height: $(window).height() - 400,
                        minHeight: $(window).height() * 0.5,
                        spinner: false
                    }),
                    rows: {
                        autoHide: false,
                        beforeTemplate: function (row, data, index) {
                            $(row).prop('rowData', data);
                            $(row).attr('tabindex', 0);
                        },
                        afterTemplate: function (row, data, index) {
                        }
                    },
                    toolbar: dtOptions.toolbar,
                    sortable: false,
                    pagination: true,
                    columns: [
                        {
                            field: 'view',
                            width: 50,
                            title: 'View',
                            textAlign: 'center',
                            template: function (row) {
                                return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="View Details">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md view-loainquiry-profile" data-membercode="' + row.membercode + '">\
                                                <i class="la la-eye"></i>\
                                            </a>\
                                        </div>'
                            }
                        },
                        //{
                        //    field: 'used',
                        //    width: 50,
                        //    title: '<span class="text-wrap">Flag as Used</span>',
                        //    textAlign: 'center',
                        //    template: function (row) {
                        //        return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="Flag as Used">\
                        //                    <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md flag-used" data-membercode="' + row.membercode + '">\
                        //                        <i class="la la-flag-o"></i>\
                        //                    </a>\
                        //                </div>'
                        //    }
                        //},
                        {
                            field: 'membername',
                            title: 'Member Name<br/>Member ID',
                            width: 200,
                            sortable: 'asc',
                            template: function (row) {
                                return '\
                                <div class="k-user-card-v2" style = "margin-top:3px;" >\
                                    <div class="k-user-card-v2__details">\
                                        <span class="k-user-card-v2__name">'+ row.membername + '</span> <br>\
                                        <span class="k-user-card-v2__email k-link">' + row.memberno + '</span>\
                                    </div>\
                                </div>';
                            }
                        },
                        {
                            field: 'companyname',
                            width: 300,
                            title: 'Account Name',
                            textAlign: 'left'
                        },
                        {
                            field: 'loastatusname',
                            title: 'Status',
                            textAlign: 'center',
                            width: 100,
                            template: function (row) {
                                let status = {
                                    "FOR APPROVAL": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "APPROVED": {
                                        color: "success",
                                        text: "text-white",
                                    },
                                    "DISAPPROVED": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "PROCESSED": {
                                        color: "success",
                                        text: "text-white",
                                    },
                                    "INQUIRY": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "CANCELLED": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "SPECIAL APPROVAL": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "NON-AVAILMENT INQUIRY": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "APPROVED WITH GUARANTEE LETTER": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "USED": {
                                        color: "warning",
                                        text: "text-white",
                                    },
                                    "": {
                                        color: "",
                                        text: "",
                                    },
                                }

                                return `<div class="badge badge-${status[row.loastatusname].color} ${status[row.loastatusname].text} w-100">${row.loastatusname}</span>`;

                            }
                        },
                        {
                            field: 'loano',
                            title: 'Approval Code',
                            width: 100,
                            textAlign: 'center',

                        },
                        {
                            field: 'dateencoded',
                            title: 'LOA Date',
                            width: 100,
                            textAlign: 'center',
                            template: function (row) {
                                return convertDateMMDDYYYY(row.dateencoded)
                            }

                        },
                        {
                            field: '',
                            title: 'View PDF',
                            width: 50,
                            title: '<span class="text-wrap">Preview LOA</span>',
                            textAlign: 'center',
                            template: function (row) {
                                return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="View Details">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md preview-loa">\
                                                <i class="la la-file-pdf-o"></i>\
                                            </a>\
                                        </div>'
                            }
                        },
                    ]

                })

                _this.vars.dt.on('kt-datatable--on-init', e => {
                    dtContainer().prop('isKDatatable', true);

                    unBlockUi(dtContainer());
                });

                _this.vars.dt.on('kt-datatable--on-layout-updated', function () {
                    dtContainer().prop('isKDatatable', true);

                    unBlockUi(dtContainer());

                    _this.dtLoaInquiryEvents();

                    if ($('#tabContentDashboard').find('#tabForUnderwriting').prop('data') !== undefined) {
                        _this.vars.notifData = $('#tabContentDashboard').find('#tabForUnderwriting').prop('data');
                        $('#tabContentDashboard').find('#tabForUnderwriting').removeProp('data');
                    }

                });
            }();
        },
        dtLoaInquiryEvents: function () {
            let _this = Ledger;

            let dtContainer = function () {
                return $('#dtLoaInquiry');
            }

            $(dtContainer).find(".view-loainquiry-profile").on("click", function (e) {
                let data = $(e.currentTarget).closest("tr").prop('rowData');

                $('#loaInquiryProfileModal').modal('show', {
                    modalProps: {
                        loaInquiryData: data,
                    }
                });
            });

            $(dtContainer).find(".flag-used").on("click", async function (e) {
                let data = $(e.currentTarget).closest("tr").prop('rowData');

                if (data.loastatusname == "USED") {
                    toastrInfo(`The selected LOA is already USED, attempt to change LOA details is denied.`)
                    return;
                }
                
                let isContinue = await swalConfirm(`Are you sure you want to flag this request as Used?`);

                if (!isContinue) {
                    return;
                }

                $.ajax({
                    type: 'POST',
                    url: urlSetter.replace('Action', 'tag-as-used').replace('Controller', 'loa-inquiry-ledger').replace('Area', 'loainquiry'),
                    data: {
                        loano: data.loano
                    }
                }).done(res => {
                    toastrSuccess(res);
                      if (!_this.vars.dt) {
                        _this.dtLoaInquiry();
                    }
                    else {
                        if ($('#dtLoaInquiry').prop('isKDatatable')) {
                            localStorage.clear();

                            let paging = _this.vars.dt.getDataSourceParam("pagination");
                            paging.page = 1;

                            _this.vars.dt.setDataSourceParam("pagination", paging);

                            $('#dtLoaInquiry').KTDatatable().destroy();
                            let querySource = {
                                ..._this.querySource()
                            }
                            _this.dtLoaInquiry(querySource);
                        }
                    }
                    modal.modal("hide");

                });
            });

            $(dtContainer).find(".preview-loa").on("click", function (e) {
                e.stopImmediatePropagation();
                let data = $(e.currentTarget).closest("tr").prop('rowData');

                let sUrlAction = "";
                let isDownload = false;

                //if (data.claimtypecode.toUpperCase() == "IP") {
                //    SwalYes({
                //        title: `Information`,
                //        type: "info",
                //        html: `Please be informed that the preview LOA for In-Patient is not available. If you wish to have a copy of the LOA, 
                //                please feel free to reach us through the touch points below.
                //                <div class="text-center">Medical Support Center 24/7
                //                Direct line : (028) 817-7857
                //                Toll free : 1800 - 10 817 - 7857
                //                Trunkline : (028) 813 - 0131 then dial 1
                //                Globe : 09178861167
                //                Smart : 09190744201</div>`,
                //        confirmButtonText: "Ok"
                //    }, function () { });
                //    return;
                //}


                if (data.claimtypecode.toUpperCase() == "DTL") {
                    toastrInfo("No report available.");
                    return;
                }

                //if ($(e.currentTarget).hasClass("generate-loa")) {
                //    isDownload = true;
                //}

                //if (data.loastatus != 2 && data.loastatus != 5 && data.loastatus != 6 && data.loastatus != 4) {
                //    toastrInfo(`The selected member is not yet approved or processed, attempt to preview LOA is denied.`);
                //    return false;
                //}

                switch (data.claimtypecode.toUpperCase()) {
                    case "IP":
                        sUrlAction = "loa-hospitalization";
                        break;
                    case "OP":
                        sUrlAction = "loa-referral-slip";
                        //switch (data.subclaimtypedesc.toUpperCase()) {
                        //    case "APE":
                        //    case "ECU":
                        //        sUrlAction = "loa-ape";
                        //        break;
                        //    case "CONSULTATION":
                        //        sUrlAction = "loa-referral-slip";
                        //        break;
                        //    case "EMERGENCY":
                        //        sUrlAction = "loa-emergency";
                        //        break;
                        //    default:
                        //        sUrlAction = "loa-diagnostic-workup";
                        //}
                        break;
                    //case "E":
                    //    sUrlAction = "loa-emergency";
                    //    break;
                    //case "APE":
                    //    sUrlAction = "loa-ape";
                    //    break;
                    default:
                }


                let form = $("<form></form>");
                form.attr("action", urlSetter.replace('Action', sUrlAction).replace('Controller', 'reports').replace('Area', 'loainquiry'));
                form.attr("method", "POST");
                form.attr("target", "_blank");
                form.append($(`<input type="hidden" name="loacode" value="${data.loacode}">`));
                form.append($(`<input type="hidden" name="loano" value="${data.loano}">`));
                form.append($(`<input type="hidden" name="todownload" value="${isDownload}">`));

                $('body').append(form);

                form.submit();
                form.remove();















                //let filename = "";

                //switch (data.loano) {
                //    case "0921133159":
                //        filename = "0921133159- LOA Diagnostic Workup.pdf"
                //        break;
                //    case "0921133160":
                //        filename = "0921133160- LOA Referral Slip.pdf"
                //        break;
                //    case "0921133161":
                //        filename = "0921133161- LOA APE Report.pdf"
                //        break;
                //    case "0921133162":
                //        filename = "0921133162- LOA Emergency Treatment Form.pdf"
                //        break;
                //    case "1021133169":
                //        filename = "1021133169- LOA Referral Slip.pdf"
                //        break;
                //    case "1021133171":
                //        filename = "1021133171- LOA Referral Slip.pdf"
                //        break;
                //    default:
                //        filename = "";
                //}

                //if (filename == "") {
                //    toastrInfo("No records found.");
                //    return;
                //} else {
                //    let form = $("<form></form>");
                //    form.attr("action", urlSetter.replace('Action', 'download-loa-report').replace('Controller', 'loa-inquiry-ledger').replace('Area', 'loainquiry'));
                //    form.attr("method", "POST");
                //    form.attr("target", "_blank");
                //    form.append($(`<input type="hidden" name="filename" value="${filename}">`));

                //    $('body').append(form);

                //    form.submit();
                //    form.remove();

                //    return;
                //}

            });
        },
        ledgerEvents: function () {
            let _this = Ledger;
            let container = _this.queryContainer

            container.find("#btnCreateRequestLoa").on("click", function (e) {
                e.stopImmediatePropagation();
                $('#memberEligibilityModal').modal('show', {
                    modalProps: {
                        loaRequestData: null,
                    }
                });

            });
        },
        filter: function () {
            let _this = Ledger;
            let container = _this.queryContainer

            container.find('input:not(.quick-search):not(.tt-input):not(.datepicker)').on('keydown', function (e) {
                if (e.which === 13) {
                    e.preventDefault();
                    FilterDataTable();
                }
            });

            container.find('#dateSubmittedTo').datepicker().on('changeDate', e => {
                FilterDataTable();
            });

            container.find('#btnResetQuery').on('click', e => {
                _this.resetQuerySource();
                FilterDataTable();
            });

            function FilterDataTable() {
                if ($('#dtLoaInquiry').prop('isKDatatable')) {
                    localStorage.clear();

                    let paging = _this.vars.dt.getDataSourceParam("pagination");
                    paging.page = 1;

                    _this.vars.dt.setDataSourceParam("pagination", paging);

                    $('#dtLoaInquiry').KTDatatable().destroy();
                    let querySource = {
                        ..._this.querySource()
                    }
                    _this.dtLoaInquiry(querySource);
                }
            }

        },
        resetQuerySource: function (e) {
            let _this = Ledger;
            let container = _this.queryContainer


            container.find('input[type=text]').val("");

            let aDayAgo = moment(new Date()).subtract(5, 'days').format('MM/DD/YYYY');
            container.find('#dateSubmittedFrom').datepicker('update', aDayAgo);
            container.find('#dateSubmittedTo').datepicker('update', new Date());
        },
        init() {
            Ledger.ledgerEvents();
            Ledger.tabEvents();
            Ledger.filter();
        }
    }

    let Profile = {
        modal: $('#loaInquiryProfileModal'),
        vars: {
            selectedLoaInquiry: null,
        },
        modalEvents: function () {
            let _this = Profile;
            let modal = this.modal;

            modal.on('show.bs.modal', async function (e) {
                let loano = e.relatedTarget.modalProps.loaInquiryData.loano;
                _this.setMemberInfo(loano);
            });

            modal.on('shown.bs.modal', function (e) {
     
            });

            modal.on('hide.bs.modal', function (e) {
           
            });

        },
        getLoaInquiryInfo: async function (loano) {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'get-loa-inquiry-profile').replace('Controller', 'loa-inquiry-ledger').replace('Area', 'loainquiry'),
                    { loano: loano },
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
        setMemberInfo: async function (loano) {
            let _this = Profile;
            let modal = this.modal;

            blockUi(modal.find(".modal-content"), "Loading...");
            _this.vars.selectedLoaInquiry = await _this.getLoaInquiryInfo(loano);
     
            let data = _this.vars.selectedLoaInquiry;


            if (data.gender == "F") {
                modal.find('#imgProfile').attr('src', '../../Assets/Images/ic_girl.png');
            } else {
                modal.find('#imgProfile').attr('src', '../../Assets/Images/ic_boy.png');
            }


            modal.find("#lblMemberName").html(data.membername.toUpperCase());
            modal.find("#lblCompanyName").html(data.companyname.toUpperCase());

            modal.find("#lblScheduledVisitOn").html(convertDateMMDDYYYY(data.dateposted));
            modal.find("#lblValidityPeriod").html(convertDateMMDDYYYY(data.loadatedue));
            modal.find("#lblApprovalCode").html(data.loano);
            modal.find("#lblApprovedAmount").html(formatToCurrency(data.amount));
            modal.find("#lblRfpNo").html(dataNullOrEmpty(data.rfpno));
            modal.find("#lblReason").html(truncateLongText(dataNullOrEmpty(data.reason)));
            modal.find("#lblDoctorName").html(truncateLongText(dataNullOrEmpty(data.doctorname)));
            modal.find("#lblChiefOfComplain").html(truncateLongText(dataNullOrEmpty(data.admittingtext)));
            modal.find("#lblLoaStatus").html(dataNullOrEmpty(toSentenceCase(data.status)));

            if (data.status == "APPROVED") {
                modal.find("#btnUsed").show();
            } else {
                modal.find("#btnUsed").hide();
            }

            unBlockUi(modal.find(".modal-content"));
        },
        init() {
            Profile.modalEvents();
        }
    }

    return {
        init() {
            Ledger.init();
            Profile.init();
        }
    }
}();

$(document).ready(() => {
    LoaInquiryLedger.init();

})