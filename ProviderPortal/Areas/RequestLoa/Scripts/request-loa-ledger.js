
let RequestLoaLedger = function () {

    let attachmentlist = [];
    let procedurelist = [];

    const dropdowns = {
        memberstatus: function ($dropdown, defaultText = "", defaultValue = "") {
            return new Promise((resolve, reject) => {
                $.getJSON(
                    urlSetter.replace('Action', 'status').replace('Controller', 'common').replace('Area', 'framework'),
                    { statusfor: 'MEMBER' },
                    res => {
                        if (res.hasOwnProperty('data')) {
                            if (res.data.length !== 0) {
                                $($dropdown).empty().append($('<option>', { value: defaultValue, text: defaultText }));
                                for (let k = 0; k < res.data.length; k++) {
                                    $($dropdown).append($('<option>', {
                                        value: res.data[k].statusno,
                                        text: res.data[k].statusname
                                    }));
                                }
                                $($dropdown).selectpicker('refresh');
                            }
                            resolve(res.data);
                        }
                    }
                );
            });
        },
        loastatus: function ($dropdown, defaultText = "", defaultValue = "") {
            return new Promise((resolve, reject) => {
                $.getJSON(
                    urlSetter.replace('Action', 'common-status').replace('Controller', 'common').replace('Area', 'framework'),
                    { statusfor: 'LOA REQUEST' },
                    res => {
                        if (res.hasOwnProperty('data')) {

                            let statusData = res.data;

                            statusData = statusData.filter(stat => stat.statusname !== "USED");

                            if (statusData.length !== 0) {
                                $($dropdown).empty().append($('<option>', { value: defaultValue, text: defaultText }));
                                for (let k = 0; k < statusData.length; k++) {
                                    $($dropdown).append($('<option>', {
                                        value: statusData[k].statusno,
                                        text: statusData[k].statusname,
                                    }));
                                }
                                $($dropdown).selectpicker('refresh');
                            }
                            resolve(statusData);
                        }
                    }
                );
            });
        },
        reasonforrequest: function ($dropdown, defaultText = "", defaultValue = "") {
            return new Promise((resolve, reject) => {
                $.getJSON(
                    urlSetter.replace('Action', 'get-reason-for-request').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    res => {
                        if (res.hasOwnProperty('data')) {
                            if (res.data.length !== 0) {
                                $($dropdown).empty().append($('<option>', { value: defaultValue, text: defaultText }));
                                for (let k = 0; k < res.data.length; k++) {
                                    $($dropdown).append($('<option>', {
                                        value: res.data[k].categcode,
                                        text: res.data[k].description
                                    }));
                                }
                                $($dropdown).selectpicker('refresh');
                            }
                            resolve(res.data);
                        }
                    }
                );
            });
        },
    };

    let Ledger = {
        queryContainer: $('#queryRequestLoaLedger'),
        querySource() {
            let _this = Ledger;
            let container = _this.queryContainer
            return {
                membername: container.find("#txtSearchAcctMember").val() == "" ? "" : container.find("#txtSearchAcctMember").val().toUpperCase().trim(),
                claimtype: 0,
                companyname: container.find("#txtAccountName").val() == "" ? "" : container.find("#txtAccountName").val().toUpperCase().trim(),
                datefrom: container.find("#dateRequestFrom").val(),
                dateto: container.find("#dateRequestTo").val(),
                memberstatus: container.find("#drpMemberStatus option:selected").val(),
                loastatus: container.find("#drpLoaStatus option:selected").val() == 0 ? "" : container.find("#drpLoaStatus option:selected").text(),
            }
        },
        vars: {
            dt: null,
            isDropdownReloaded: false,
        },
        tabEvents() {
            let _this = Ledger;
            let container = this.queryContainer;

            if ($('#headerTabButtons').length == 0) {
                return;
            }

            $('#headerTabButtons').find('a[data-target="#tabRequestLoa"]')
                .on('show.bs.tab', (e) => {
                    if ($('#tabContentDashboard').find('#tabRequestLoa').prop('data') !== undefined) {
                        $('#tabContentDashboard').find('#tabRequestLoa').removeProp('data');
                    }
                }).on('shown.bs.tab', function (e) {
                    $('.content-body').scrollTop(0);
                    $('.modal-backdrop fade show').remove();


                    let init = async function () {
                        if (!_this.vars.dt) {
                            _this.dtRequestLoa();
                        }
                        else {
                            if ($('#dtRequestLoa').prop('isKDatatable')) {
                                localStorage.clear();

                                let paging = _this.vars.dt.getDataSourceParam("pagination");
                                paging.page = 1;

                                _this.vars.dt.setDataSourceParam("pagination", paging);

                                $('#dtRequestLoa').KTDatatable().destroy();
                                let querySource = {
                                    ..._this.querySource()
                                }
                                _this.dtRequestLoa(querySource);
                            }
                        }


                        if (!_this.vars.isDropdownReloaded) {
                            await dropdowns.memberstatus(container.find('#drpMemberStatus'), "SELECT MEMBER STATUS", "0");
                            await dropdowns.loastatus(container.find('#drpLoaStatus'), "SELECT LOA STATUS", "0");
                            _this.vars.isDropdownReloaded = true;
                        }

                    }();

                });
        },
        ledgerInputs() {
            let _this = Ledger,
                container = _this.queryContainer;

            let datepickers = function () {

                let arrows;
                if (KTUtil.isRTL()) {
                    arrows = {
                        leftArrow: '<i class="la la-angle-right"></i>',
                        rightArrow: '<i class="la la-angle-left"></i>'
                    };
                }
                else {
                    arrows = {
                        leftArrow: '<i class="la la-angle-left"></i>',
                        rightArrow: '<i class="la la-angle-right"></i>'
                    };
                }

                let options = function (inputs) {
                    return {
                        inputs: inputs,
                        todayBtn: "linked",
                        clearBtn: true,
                        orientation: "bottom left",
                        todayHighlight: true,
                        autoclose: true,
                        templates: arrows
                    }
                };

                let datepickerInputs = [
                    {
                        datefrom: container.find('#dateRequestFrom'),
                        dateto: container.find('#dateRequestTo')
                    },
                ]

                for (let _daterange of datepickerInputs) {

                    let $datePickers = _daterange.datefrom.add(_daterange.dateto);

                    $datePickers.inputmask({
                        alias: "datetime",
                        inputFormat: 'mm/dd/yyyy',
                        positionCaretOnClick: 'select',
                        clearIncomplete: 1
                    });


                    _daterange.datefrom.datepicker(options()).on('show hide', function (event) {
                        event.stopPropagation();
                    }).on('changeDate', e => {

                        if (moment(_daterange.dateto.val()).isBefore(_daterange.datefrom.val(), 'day')) {
                            _daterange.datefrom.datepicker('setDate', _daterange.dateto.val());
                        }

                        _daterange.dateto.focus();
                    });

                    _daterange.dateto.datepicker(options()).on('show hide', function (event) {
                        event.stopPropagation();
                    }).on('changeDate', e => {
                        //checkDateRange(_daterange.dateto, _daterange.datefrom);
                    });

                    _daterange.dateto.on('keydown', e => {
                        if (e.which == 13) {
                            //checkDateRange(_daterange.dateto, _daterange.datefrom);
                        }
                    });

                }

                container.find('#dateRequestFrom').datepicker('update', subtractDateV2('months', 1));
                container.find('#dateRequestTo').datepicker('update', dateToday());

            }();

            let typeahead_accounts = function () {

                initiateTypeAhead(
                    {
                        container: container,
                        textfield: container.find('#txtAccountName'),
                        clearbutton: container.find('#btnResetSearchAccount'),
                        bloodhound: bHound.accounts,
                        disableonselect: true,
                        enablepopover: false,
                        onselect: function (e, data, clearbutton, textfield, clearEvent) {
                            container.find('#txtHCompCode').val(data.compcode);
                            container.find('#btnResetSearchAccount').focus();

                            FilterDataTable();
                        },
                        onclear: function () {
                            container.find('#txtHCompCode').val(0);

                            FilterDataTable();
                        },
                        name: 'accounts',
                        displaykey: 'companyname',
                        itemtemplate: 'accounts',
                    }
                );
            }();

            let typeahead_members = function () {

                initiateTypeAhead(
                    {
                        container: container,
                        textfield: container.find('#txtSearchAcctMember'),
                        clearbutton: container.find('#btnResetSearchMember'),
                        bloodhound: bHound.members,
                        disableonselect: true,
                        enablepopover: false,
                        onselect: function (e, data, clearbutton, textfield, clearEvent) {
                            container.find('#txtMemberNo').val(data.memberno);
                            container.find('#txtMemberCode').val(data.membercode);
                            container.find('#btnResetSearchMember').focus();

                            FilterDataTable();
                        },
                        onclear: function (e) {
                            container.find('#txtMemberNo').val(0);
                            container.find('#txtMemberCode').val(0);

                            FilterDataTable();
                        },
                        name: 'members',
                        displaykey: 'membername',
                        itemtemplate: 'members',
                    }
                );
            }();

            function FilterDataTable() {
                if ($('#dtRequestLoa').prop('isKDatatable')) {
                    localStorage.clear();

                    let paging = _this.vars.dt.getDataSourceParam("pagination");
                    paging.page = 1;

                    _this.vars.dt.setDataSourceParam("pagination", paging);

                    $('#dtRequestLoa').KTDatatable().destroy();
                    let querySource = {
                        ..._this.querySource()
                    }
                    _this.dtRequestLoa(querySource);
                }
            }

        },
        dtRequestLoa() {
            let _this = Ledger;
            let dtContainer = function () {
                return $('#dtRequestLoa');
            }

            let datatable = function () {
                if (dtContainer().length === 0) {
                    return;
                }

                _this.vars.dt = dtContainer().KTDatatable({
                    data: {
                        type: 'remote',
                        source: {
                            read: {
                                url: urlSetter.replace('Action', 'requestloaledger').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                                params: _this.querySource(),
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
                            width: 40,
                            title: 'View',
                            textAlign: 'left',
                            template: function (row) {
                                return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="View Details">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md view-request-loa-profile">\
                                                <i class="la la-eye"></i>\
                                            </a>\
                                        </div>'
                            }
                        },
                        {
                            field: 'cancel',
                            width: 50,
                            title: '<span class="text-wrap">Cancel</span>',
                            textAlign: 'left',
                            template: function (row) {
                                return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="Cancel Request">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md cancel-request">\
                                                <i class="la la-ban"></i>\
                                            </a>\
                                        </div>'
                            }
                        },
                        {
                            field: 'membername',
                            title: 'Member Name<br/>Member ID',
                            width: 200,
                            template: function (row) {
                                return '\
                                <div class="kt-user-card-v2" style = "margin-top:3px;" >\
                                    <div class="kt-user-card-v2__details">\
                                        <span class="kt-user-card-v2__name">'+ row.membername + '</span> <br>\
                                        <span class="kt-user-card-v2__email kt-link">' + row.memberno + '</span>\
                                    </div>\
                                </div>';
                            }
                        },
                        {
                            field: 'companyname',
                            title: 'Account Name',
                            width: 200,
                            textAlign: 'left'
                        },
                        {
                            field: 'status',
                            title: 'LOA Status',
                            textAlign: 'center',
                            width: 120,
                            template: function (row) {
                                let status = {
                                    "INQUIRY": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "QUEUED": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "FOR APPROVAL": {
                                        color: "info",
                                        text: "text-white",
                                    },
                                    "APPROVED": {
                                        color: "success",
                                        text: "text-white",
                                    },
                                    "PROCESSED": {
                                        color: "success",
                                        text: "text-white",
                                    },
                                    "DISAPPROVED": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "CANCELLED": {
                                        color: "danger",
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

                                return `<div class="badge badge-${status[row.status].color} ${status[row.status].text} w-100">${row.status}</span>`;
                            }
                        },
                        {
                            field: 'loano',
                            title: 'Approval Code',
                            width: 100,
                            textAlign: 'left'
                        },
                        {
                            field: 'approvedby',
                            title: 'Approved by',
                            width: 150,
                            textAlign: 'left'
                        },
                        {
                            field: 'loacode',
                            title: 'Request No.',
                            width: 100,
                            textAlign: 'left'
                        },
                        {
                            field: 'dateposted',
                            title: 'Requested Date',
                            width: 150,
                            textAlign: 'center',
                            template: function (row) {
                                return convertDateMMDDYYYY(row.dateposted)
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

                    _this.dtRequestLoaEvents();

                    if ($('#tabContentDashboard').find('#tabForUnderwriting').prop('data') !== undefined) {
                        _this.vars.notifData = $('#tabContentDashboard').find('#tabForUnderwriting').prop('data');
                        $('#tabContentDashboard').find('#tabForUnderwriting').removeProp('data');
                    }

                });
            };

            blockUi(dtContainer());
            datatable();
        },
        dtRequestLoaEvents() {
            let _this = Ledger;

            let dtContainer = function () {
                return $('#dtRequestLoa');
            }

            $(dtContainer).find(".view-request-loa-profile").on("click", function (e) {
                let data = $(e.currentTarget).closest("tr").prop('rowData');

                if (data) {
                    $('#loaRequestProfileModal').modal('show', {
                        modalProps: {
                            loaRequestData: data,
                        }
                    });
                }
            });

            $(dtContainer).find(".cancel-request").on("click", async function (e) {
                let data = $(e.currentTarget).closest("tr").prop('rowData');

                if (data.status == "CANCELLED" || data.status == "APPROVED" || data.status == "USED") {
                    toastrInfo(`The selected LOA is already ${data.status}, attempt to change LOA details is denied.`);
                    return;
                }

                let isConfirm = await swalConfirm('Are you sure you want to cancel this request?')

                if (!isConfirm) {
                    return;
                }

                blockUi(dtContainer(), "Please wait...");

                $.ajax({
                    type: "POST",
                    url: urlSetter.replace('Action', 'cancel-request').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    data: {
                        loacode: data.loacode
                    }
                }).done(function (res) {
                    _this.vars.dt.reload();
                    toastrSuccess(res);
                    unBlockUi(dtContainer());
                });

            });

            $(dtContainer).find(".preview-loa").on("click", async function (e) {
                e.stopImmediatePropagation();
                let data = $(e.currentTarget).closest("tr").prop('rowData');

                if (data.status != "APPROVED" && data.status != "PROCESSED") {
                    toastrInfo(`The selected member is not yet approved or processed, attempt to preview LOA is denied.`);
                    return false;
                }

                if (data.loano) {
                    let loadata = await _this.getLoaDetails(data.loano);

                    let sUrlAction = "";
                    let isDownload = false;

                    //if (loadata.claimtypecode.toUpperCase() == "IP") {
                    //    SwalYes({
                    //        title: `Information`,
                    //        type: "info",
                    //        html: `Please be informed that the preview LOA for In-Patient is not available. If you wish to have a copy of the LOA, 
                    //            please feel free to reach us through the touch points below.
                    //            <div class="text-center">Medical Support Center 24/7
                    //            Direct line : (028) 817-7857
                    //            Toll free : 1800 - 10 817 - 7857
                    //            Trunkline : (028) 813 - 0131 then dial 1
                    //            Globe : 09178861167
                    //            Smart : 09190744201</div>`,
                    //        confirmButtonText: "Ok"
                    //    }, function () { });
                    //    return;
                    //}

                    if (loadata.claimtypecode.toUpperCase() == "DTL") {
                        toastrInfo("No report available.");
                        return;
                    }

                    switch (loadata.claimtypecode.toUpperCase()) {
                        case "IP":
                            sUrlAction = "loa-hospitalization";
                            break;
                        case "OP":
                        case "E":
                            sUrlAction = "loa-referral-slip";
                            //switch (loadata.subclaimtypedesc.toUpperCase()) {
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
                    form.append($(`<input type="hidden" name="loacode" value="${loadata.loacode}">`));
                    form.append($(`<input type="hidden" name="loano" value="${loadata.loano}">`));
                    form.append($(`<input type="hidden" name="todownload" value="${isDownload}">`));

                    $('body').append(form);

                    form.submit();
                    form.remove();
                }
            });

        },
        getLoaDetails(loano) {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'loainquiryledger-loano').replace('Controller', 'loa-inquiry-ledger').replace('Area', 'loainquiry'),
                    { loano: loano },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data[0]);
                        } else {
                            ApiErrorException(res);
                        }
                    }
                );
            });
        },
        filter() {
            let _this = Ledger;
            let container = this.queryContainer;

            container.find('select').on('change', e => {
                e.preventDefault();
                FilterDataTable();
            });

            container.find('input:not(.quickt-search):not(.tt-input):not(.datepicker)').on('keydown', e => {
                if (e.which === 13) {
                    e.preventDefault();
                    FilterDataTable();
                }
            });

            container.find('#dateRequestTo').on('changeDate', e => {
                e.preventDefault();
                FilterDataTable();
            });

            container.find('#btnResetQuery').on('click', e => {
                _this.resetQuerySource();
                FilterDataTable();
            });

            function FilterDataTable() {
                if ($('#dtRequestLoa').prop('isKDatatable')) {
                    localStorage.clear();

                    let paging = _this.vars.dt.getDataSourceParam("pagination");
                    paging.page = 1;

                    _this.vars.dt.setDataSourceParam("pagination", paging);

                    $('#dtRequestLoa').KTDatatable().destroy();
                    let querySource = {
                        ..._this.querySource()
                    }
                    _this.dtRequestLoa(querySource);
                }
            }

        },
        resetQuerySource() {
            let _this = Ledger;
            let container = _this.queryContainer

            container.find('input[type=text]').val("");
            container.find('select.bootstrap-select').each(function (i, el) {
                $(el).selectpicker('val', $(el).find('option:first').val());
            });

            container.find('#dateRequestFrom').datepicker('update', subtractDateV2('months', 1));
            container.find('#dateRequestTo').datepicker('update', dateToday());

            container.find('input.tt-input[type=text]').parent('span.twitter-typeahead').next('button').trigger('click');
        },
        hotkeys() {
            let _this = Ledger;
            let container = _this.queryContainer;

            formUtil.selectTextOnFocus(container);

            setLedgerHotKeys(
                {
                    modalID: '',
                    ledgerID: 'dtRequestLoa',
                    onEnter: function (dt, elfocused) {
                        if (elfocused.is('#dtRequestLoa tr')) {
                            elfocused.find('td:first-child a:first').trigger('click');
                        }
                    },
                    fulldirect: true
                }
            );

            setQueryHotKeys(
                {
                    modalID: '',
                    searchContainer: 'queryRequestLoaLedger',
                    onF9: function (searchContainer, elFocused) {
                        searchContainer.find('#advancedQueryContainer').collapse('toggle');
                    },
                    onF6: function (searchContainer, elFocused) {
                        searchContainer.find('#txtMemberName').trigger('focus');
                    }
                }
            );


        },
        init() {
            Ledger.ledgerInputs();
            Ledger.tabEvents();
            Ledger.filter();
            Ledger.hotkeys();
        }
    }

    let Profile = {
        modal: $('#loaRequestProfileModal'),
        vars: {
            selectedLoaRequest: null,
            selectedLoaRequestImages: null,
            elScroll: null,
            validator: null,
            dt: null,
        },
        modalInputs() {
            let _this = Profile;
            let modal = _this.modal;



            let maxlength = function () {
                modal.find('#txtNewDiscussion').maxlength({
                    threshold: 5,
                    alwaysShow: true,
                    appendToParent: true,
                    validate: true,
                    warningClass: "kt-badge kt-badge--warning kt-badge--rounded kt-badge--inline text-light",
                    limitReachedClass: "kt-badge kt-badge--success kt-badge--rounded kt-badge--inline"
                }).on('keydown', function (event) {
                    if (event.which === 13) {
                        let sMessage = $(this).val().trim();
                        if (sMessage !== '' && sMessage.replace(/\r|\n/, '').length) {
                            modal.find('#btnSendMessage').trigger('click');
                        }
                    }
                });
            }()


            //modal.find('#txtNewDiscussion').on('keydown', e => {
            //    if (e.which === 13) {
            //        modal.find('#btnSendMessage').trigger("click");
            //    }
            //});

            modal.find('a[data-target="#tabLoaRequestDetails"]').on("click", async e => {

                modal.find("#btnUploadImage").addClass("d-none");

            });

            modal.find('a[data-target="#tabLoaRequestImages"]').on("click", async e => {

                modal.find("#btnUploadImage").removeClass("d-none");

                if (_this.vars.selectedLoaRequest.status == "APPROVED" || _this.vars.selectedLoaRequest.status == "CANCELLED") {
                    modal.find("#btnUploadImage").attr("disabled", true).removeClass("btn-success").addClass("btn-secondary");
                } else {
                    modal.find("#btnUploadImage").attr("disabled", false).addClass("btn-success").removeClass("btn-secondary");
                }

                if (_this.vars.dt) {
                    _this.vars.dt.reload();
                } else {
                    _this.dtImages();
                }

            });

            modal.find("#btnSendMessage").on("click", e => {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (modal.find("#txtNewDiscussion").val() == "") {
                    return;
                }

                _this.validationAndSave()
            })

        },
        modalEvents() {
            let _this = Profile;
            let modal = _this.modal;
            let form = modal.find('#formDiscussions');

            modal.on('show.bs.modal', async e => {
                let iLoaCode = e.relatedTarget.modalProps.loaRequestData.loacode;

                blockUi(modal.find(".modal-content"), "Loading...");

                _this.vars.selectedLoaRequest = await _this.getLoaRequestInfo(iLoaCode);
                _this.setMemberInfo();

                _this.setDiscussion();
                //_this.getLoaRequestDiscussions();


                modal.attr('data-code', _this.vars.selectedLoaRequest.loacode);

                unBlockUi(modal.find(".modal-content"));

            });

            modal.on('shown.bs.modal', e => {
                modal.find('#txtNewDiscussion').focus();

                if (_this.vars.dt) {
                    _this.vars.dt.reload();
                } else {
                    _this.dtImages();
                }

                modal.find("#btnUploadImage").on("click", function () {

                    $('#loaRequestProfileAddImageModal').modal('show', {
                        modalProps: {
                            loaRequestData: _this.vars.selectedLoaRequest,
                            saveCallback: function () {

                                if (_this.vars.dt) {
                                    _this.vars.dt.reload();
                                } else {
                                    _this.dtImages();
                                }

                            }
                        }
                    });

                });
            });

            modal.on('hide.bs.modal', e => {
                modal.find('a[data-target="#tabLoaRequestDetails"]').trigger("click");
                modal.find("#details").animate({ scrollTop: 0 }, 'fast');

                modal.find("#txtNewDiscussion").val("");

                if (_this.vars.dt) {
                    $('#dtImages').KTDatatable().destroy();
                }
                _this.vars.dt = null;
            });

        },

        getLoaRequestInfo(loacode) {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'get-loarequest-profile').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    { loacode: loacode },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                        }
                    }
                );
            });
        },
        setMemberInfo() {
            let _this = Profile;
            let modal = _this.modal;
            let data = _this.vars.selectedLoaRequest;

            if (data.gender == "F") {
                modal.find('#imgProfile').attr('src', '../../Assets/Images/ic_girl.png');
            } else {
                modal.find('#imgProfile').attr('src', '../../Assets/Images/ic_boy.png');
            }

            modal.find("#lblRequestNo").html(dataNullOrEmpty(data.entryno));
            modal.find("#lblRequestedOn").html(convertDateMMDDYYYY(data.dateposted));
            modal.find("#lblScheduledVisitOn").html(convertDateMMDDYYYY(data.dateavailed));
            modal.find("#lblValidityPeriod").html(convertDateMMDDYYYY(data.loadatedue));
            modal.find("#lblApprovalCode").html(dataNullOrEmpty(data.loano));
            modal.find("#lblLoaStatus").html(dataNullOrEmpty(toSentenceCase(data.status)));
            modal.find("#lblDoctorName").html(dataNullOrEmpty(data.doctorname));

            let sProcedures = data.procedures == "" ? "" : (" : " + data.procedures);
            modal.find("#lblReasonForRequest").html(dataNullOrEmpty(data.reason) + sProcedures);
            modal.find("#lblLoaStatus").html(dataNullOrEmpty(data.status));
            modal.find("#lblApprovedBy").html(dataNullOrEmpty(data.approvedby));
            modal.find("#lblApprovedAmount").html(formatToCurrency(data.approvedamount));
            modal.find("#lblRfpNo").html(dataNullOrEmpty(data.rfpno));
            modal.find("#lblChiefComplaint").html(dataNullOrEmpty(data.admittingtext));

            modal.find("#lblMemberName").html(data.membername);
            modal.find("#lblCompanyName").html(data.companyname.toUpperCase());

            if (modal.find("#lblReasonForRequest").text().includes("LABORATORY")) {
                modal.find("#lblCaptionChiefComplaint").text("Diagnosis");
            } else {
                modal.find("#lblCaptionChiefComplaint").text("Chief Complaint");
            }

            unBlockUi(modal.find("#modal-content"));
        },

        getLoaRequestDiscussion() {
            let _this = Profile;

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'get-discussions').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    {
                        loacode: _this.vars.selectedLoaRequest.loacode
                    },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                        }
                    }
                );
            });
        },
        setDiscussion() {
            let _this = Profile;
            let modal = _this.modal;
            let form = modal.find('#formDiscussions');

            let init = async function () {

                if (_this.vars.selectedLoaRequest.status == "APPROVED" || _this.vars.selectedLoaRequest.status == "CANCELLED") {
                    modal.find("#txtNewDiscussion").attr("disabled", true).addClass("bg-secondary");
                } else {
                    modal.find("#txtNewDiscussion").attr("disabled", false).removeClass("bg-secondary");
                }
                

                let data = await _this.getLoaRequestDiscussion();

                data = data.sort(function (a, b) { return a.detno > b.detno ? 1 : -1; });

                form.find('.kt-scroll').empty();

                if (data.length === 0) {
                    form.find('.kt-scroll').append(`<h5 class="text-center text-secondary">No discussions yet</h5>`);
                    form.find('.kt-scroll').animate({ scrollTop: 0 }, 'fast');
                    return;
                }

                for (let i = 0; i < data.length; i++) {
                    let userImageFallback = '../../Assets/Images/default_profile.png';

                    data[i].profileimage = data[i].profileimage ? data[i].profileimage + `?c=${new Date().getTime()}` : userImageFallback;
                    if (data[i].postedbycode != global_state.userno) {
                        form.find('.kt-scroll').append(
                            `<div class="d-flex flex-row justify-content-left align-items-center mt-2 mr-auto">
                                    <div class="kt-notification__item user_1 pl-2 pr-2 pt-1 pb-1">
                                        <div class="kt-notification__item-details m-2 ml-3">
                                        <div class="kt-notification__item-time"><b>${data[i].postedby.toCapitalCasing()}</b> ${moment(data[i].dateposted).isSame(moment(), 'day') ? 'Today, ' + convertTimehmmA(data[i].dateposted) : convertDateMMDDhhmmA(data[i].dateposted)}</div>
                                        <div class="kt-notification__item-title mt-1">${data[i].discussion}</div>
                                    </div>
                                </div>`
                        );
                    } else {
                        form.find('.kt-scroll').append(
                            `<div class="d-flex flex-row-reverse justify-content-left align-items-center mt-2 ml-auto">
                                    <div class="kt-notification__item user_2 pl-2 pr-2 pt-1 pb-1">
                                        <div class="kt-notification__item-details m-2 mr-3">
                                        <div class="kt-notification__item-time text-right"><b>${data[i].postedby.toCapitalCasing()}</b> ${moment(data[i].dateposted).isSame(moment(), 'day') ? 'Today, ' + convertTimehmmA(data[i].dateposted) : convertDateMMDDhhmmA(data[i].dateposted)}</div>
                                        <div class="kt-notification__item-title mt-1 text-right">${data[i].discussion}</div>
                                    </div>

                                 </div>`
                        );
                    }
                }

                form.find('.kt-scroll').animate({ scrollTop: form.find('.kt-scroll').prop('scrollHeight') - form.find('.kt-scroll').prop('clientHeight') }, 'fast');
            

            }();

        },

        dtImages() {
            let _this = Profile;
            let modal = _this.modal;
            let dtContainer = function () {
                return modal.find('#dtImages');
            }

            let datatable = function () {

                if (dtContainer().length === 0) {
                    return;
                }

                _this.vars.dt = dtContainer().KTDatatable({
                    data: {
                        type: 'remote',
                        source: {
                            read: {
                                url: urlSetter.replace('Action', 'get-loarequest-images').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                                method: "POST", // POST keeps pagination[...] out of the URL (OCI WAF rule 942432 blocks it in ARGS_NAMES)
                                params: {
                                    loacode: _this.vars.selectedLoaRequest.loacode,
                                },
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
                    toolbar: dtOptions.toolbar,
                    sortable: false,
                    pagination: false,
                    rows: {
                        autoHide: false,
                        beforeTemplate: function (row, data, index) {
                            $(row).prop('rowData', data);
                            $(row).attr('tabindex', 0);
                        },
                        afterTemplate: function (row, data, index) {
                            $(row).prop('rowData', data);
                            $(row).find('.dropdown-menu').prop('rowData', data);

                            dt_rowtabindex({
                                row: row
                            });

                        },
                    },
                    columns: [
                        
                        {
                            field: 'view',
                            width: 50,
                            title: 'View',
                            textAlign: 'left',
                            template: function (row) {
                                return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="View Attachment">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md view-request-image">\
                                                <i class="la la-eye"></i>\
                                            </a>\
                                        </div>'
                            }
                        },
                        {
                            field: 'categname',
                            title: 'Category Name',
                            width: 500,
                            template: function (row) {
                                return row.categname
                            }
                        },
                        {
                            field: 'remove',
                            title: 'Remove',
                            width: 50,
                            textAlign: 'center',
                            template: function (row) {
                                return `
                                    <a href="javascript:;" class="btn btn-sm btn-clean btn-icon btn-icon-md remove-request-image" title="Remove">
                                        <span data-toggle="tooltip" data-placement="top" title="Remove">
                                            <i class="la la-trash text-danger"></i>
                                        </span>
                                    </a>`;
                            }
                        },
                    ]
                });

                _this.vars.dt.on('kt-datatable--on-init', e => {
                    dtContainer().prop('isKDatatable', true);

                    //unBlockUi(dtContainer().parent());
                });

                _this.vars.dt.on('kt-datatable--on-layout-updated', function () {
                    dtContainer().prop('isKDatatable', true);
                    dtContainer().fadeIn(250, function () {
                        unBlockUi(dtContainer().parent());
                    });

                    _this.dtImagesEvents(dtContainer());

                });

            };

            datatable();

        },
        dtImagesEvents(dtContainer) {
            let _this = Profile;

            dtContainer.find(".view-request-image").on("click", e => {
                e.stopImmediatePropagation();
                let data = $(e.currentTarget).closest('tr').prop('rowData');

                $('#loaRequestProfileViewImageModal').modal('show', {
                    modalProps: {
                        categname: data.categname,
                        url: data.imageurl,
                    }
                });

            });

            dtContainer.find(".remove-request-image").on("click", async e => {
                e.stopImmediatePropagation();
                let rowData = $(e.currentTarget).closest('tr').prop('rowData');

                if (_this.vars.selectedLoaRequest.status == "APPROVED" || _this.vars.selectedLoaRequest.status == "CANCELLED") {
                    toastrError(`Selected loa request is already ${_this.vars.selectedLoaRequest.status}. Attempt to remove attachment is denied.`);
                    return;
                } 

                let isContinue = await swalConfirm(`Are you sure you want to remove this attachment?`);

                if (!isContinue) {
                    return;
                }

                $.getJSON(
                    urlSetter.replace('Action', 'remove-images').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    {
                        detno: rowData.detno,
                        sysfilename: rowData.sysfilename,
                        loacode: _this.vars.selectedLoaRequest.loacode
                    },
                    function (res) {
                        _this.vars.dt.reload();
                        toastrSuccess(res);

                    }
                );

            });
        },

        validationAndSave() {
            let _this = Profile;
            let modal = _this.modal;
            let form = modal.find('#formDiscussions');


            let init = function () {

                let data = _this.vars.selectedLoaRequest;

                form.find('.kt-scroll').append(
                    `<div class="d-flex flex-row-reverse justify-content-left align-items-center mt-4 ml-auto animated slideInUp discussion-sending-template">
                            <div class="kt-notification__item user_2 pl-2 pr-2 pt-1 pb-1">
                                <div class="kt-notification__item-details m-2 mr-3">
                                <div class="kt-notification__item-time text-right">Sending... <i class="fas fa-circle-notch fa-spin"></i></div>
                                <div class="kt-notification__item-title  mt-3 text-right">${form.find('#txtNewDiscussion').val()}</div>
                            </div>
                        </div>
                    `);
                form.find('.kt-scroll').animate({ scrollTop: form.find('.kt-scroll').prop('scrollHeight') }, 'fast');

                let postData = {
                    loacode: data.loacode,
                    membercode: data.membercode,
                    discussion: modal.find("#txtNewDiscussion").val(),
                }

                $.ajax({
                    type: "POST",
                    url: urlSetter.replace('Action', 'save-discussions').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    data: postData
                }).done(res => {
                    if (res.hasOwnProperty('data')) {
                        _this.setDiscussion();
                        form.find('#txtNewDiscussion').val('');
                    } else {
                        ApiErrorException(res);
                    }
                    form.find('h4.text-secondary').remove();
                    form.find('.d-flex.flex-row-reverse.discussion-sending-template').remove();
                    form.find('.kt-scroll').animate({ scrollTop: form.find('.kt-scroll').prop('scrollHeight') }, 'fast');
                }).fail(res => {
                    ApiErrorException(res);

                    form.find('.d-flex.flex-row-reverse.discussion-sending-template').remove();
                    form.find('.kt-scroll').animate({ scrollTop: form.find('.kt-scroll').prop('scrollHeight') }, 'fast');
                });

            }()


        },
        init() {
            Profile.modalEvents();
            Profile.modalInputs();
            //Profile.validationAndSave();
        }
    }

    let ViewImage = {
        modal: $('#loaRequestProfileViewImageModal'),
        modalEvents: function () {
            let _this = ViewImage;
            let modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
                let categname = e.relatedTarget.modalProps.categname;
                let url = e.relatedTarget.modalProps.url;

                modal.find(".image-display").attr('src', url);
                modal.find("p.modal-title").html(categname);

            });

            modal.on('shown.bs.modal', function (e) {



            });

            modal.on('hide.bs.modal', function (e) {
                modal.find('a[href="#tabLoaRequestDetails"]').trigger("click");
                modal.find("#details").animate({ scrollTop: 0 }, 'fast');
            });

        },
        init() {
            ViewImage.modalEvents();
        }
    }

    let Create = {
        modal: $('#createRequestLoaModal'),
        vars: {
            providerDetails: null,
            selectedMember: null,
            selectedDoctor: null,
            procedurelist: [],
            attachmentlist: [],
            
            attachmentcategory: 0,
            dropzone: null,

            selectedcpt: [],
            cptno: [],
            cptname: [],

            validator: null,

            wizard: new KWizard('k_wizard_v3', {
                startStep: 1,
                manualStepForward: false
            }),
        },
        modalInputs: function () {
            let _this = Create;
            let modal = _this.modal;
            let form = modal.find("#frmCreateRequestLoa");

            let datepickers = function () {

                let arrows;
                if (KTUtil.isRTL()) {
                    arrows = {
                        leftArrow: '<i class="la la-angle-right"></i>',
                        rightArrow: '<i class="la la-angle-left"></i>'
                    };
                }
                else {
                    arrows = {
                        leftArrow: '<i class="la la-angle-left"></i>',
                        rightArrow: '<i class="la la-angle-right"></i>'
                    };
                }

                let options = function (inputs) {
                    return {
                        inputs: inputs,
                        todayBtn: "linked",
                        clearBtn: true,
                        orientation: "bottom left",
                        todayHighlight: true,
                        autoclose: true,
                        templates: arrows
                    }
                };

                for (let datepicker of modal.find('.datepicker')) {
                    $(datepicker).inputmask('datetime', {
                        inputFormat: 'mm/dd/yyyy',
                        placeholder: 'mm/dd/yyyy',
                        positionCaretOnClick: 'select',
                        clearIncomplete: true,
                        oncomplete: function () {
                            $(datepicker).trigger('changeDate');
                            $('div.datepicker.datepicker-dropdown.dropdown-menu').remove();
                        }
                    });
                }

                modal.find("#txtDateOfVisit").val(moment().format("MM/DD/YYYY"));
                modal.find("#lblScheduledOn").text(modal.find("#txtDateOfVisit").val());

                modal.find('#txtDateOfVisit')
                    .datepicker(options())
                    .datepicker('setEndDate', moment().add(7, 'days').format("MM/DD/YYYY"))
                    .on('show hide', e => {
                        e.stopPropagation();
                    })
                    .on('propertychange', e => {
                        
                        $(e.currentTarget).datepicker('hide');
                    })
                    .on('changeDate', async function (e) {
                        e.stopImmediatePropagation();
                    

                    });
            };

            let typeahead_doctors = function () {
                initiateTypeAhead(
                    {
                        container: modal.find('#_QuickSearchDoctors'),
                        textfield: modal.find('#txtDoctorName'),
                        clearbutton: modal.find('#btnResetSearchDoctor'),
                        bloodhound: bHound.doctors,
                        disableonselect: true,
                        enablepopover: false,
                        onselect: async function (e, data, clearbutton, textfield, clearEvent) {
                            _this.vars.selectedDoctor = data;
                            modal.find("#hiddenSearchDoctorcode").val(data.doctorcode);
                        },
                        onclear: function () {
                            modal.find("#txtDoctorName").attr("disabled", "disabled").css("background", "white");
                            modal.find("#hiddenSearchDoctorcode").val(0);
                            //_this.resetData().members();
                        },
                        name: 'doctorsearch',
                        displaykey: 'doctorname',
                        itemtemplate: 'doctorsearch',
                    }
                );
            }();

            let inputMasks = function () {
                initInputMask.decimal({
                    input: $('#txtAmount'),
                    integerDigits: 9,
                    decimalDigits: 2,
                    min: 0,
                    max: 999999999,
                    defval: 0,
                });
            }();

            let customEvents = function () {
                //form.on('member:scheduledon', (e) => {
                //    modal.find(".input-scheduled-on").removeClass("d-none");
                //    modal.find("#lblScheduledOn").text(convertDateMMMMDDYYYY(modal.find("#txtDateOfVisit").val()));
                //});

                form.on('member:reasonrequest', (e) => {
                    modal.find(".input-reason-request").removeClass("d-none");

                    let reason = modal.find("#drpReasonForRequest option:selected").text();
                    let val = ""; 

                    if (reason.includes("LABORATORY")) {
                        let procedures = procedurelist.map(function (a) {
                            return a.description
                        })

                        val = "LABORATORY EXAM : " + procedures.join(";");
                    } else {
                        val = modal.find("#drpReasonForRequest option:selected").val() == "" ? "Not specified" : modal.find("#drpReasonForRequest option:selected").text();
                    }

                    modal.find("#lblReasonForRequest").text(val);
                });

                form.on('member:chiefcomplaint', (e) => {
                    modal.find(".input-chief-complaint").removeClass("d-none");
                    let val = modal.find("#drpChiefComplaint option:selected").val() == "" ? "Not specified" : modal.find("#drpChiefComplaint option:selected").text();

                    if (val == "OTHERS") {
                        val = val + " : " + modal.find("#txtSpecifyChiefComplaint").val().toUpperCase();
                    }

                    modal.find("#lblChiefComplaint").text(val);

                });

                form.on('member:diagnosis', (e) => {
                    modal.find(".input-chief-complaint").removeClass("d-none");
                    let val = modal.find("#drpDiagnosis option:selected").val() == "" ? "Not specified" : modal.find("#drpDiagnosis option:selected").text();

                    if (val == "OTHERS") {
                        val = val + " : " + modal.find("#txtSpecifyDiagnosis").val().toUpperCase();
                    }

                    modal.find("#lblChiefComplaint").text(val);

                });

                form.on('member:doctorname', (e) => {
                    modal.find(".input-doctor-name").removeClass("d-none");
                    let val = global_state.usertype == "2" || global_state.usertype == "3" ? _this.vars.selectedDoctor.doctorname : global_state.doctorname;
                    modal.find("#lblDoctorName").text(val);
                });
                
            }();

            modal.find('#btnSubmit').click(e => {
                e.stopImmediatePropagation();

                if (modal.find("#chkConfirm").prop("checked") == false) {
                    toastrError("Please mark the I have Read confirmation should you wish to continue this process.");
                    return;
                }

                form.submit();
            });

            modal.find("#drpChiefComplaint").on("change", function () {
                if (modal.find("#drpChiefComplaint").val() == "OTHERS") {
                    modal.find(".specify-chief-complaints").removeClass("d-none");
                }
                else {
                    modal.find(".specify-chief-complaints").addClass("d-none");
                }

                if (_this.vars.validator) {
                    _this.vars.validator.element("#createRequestLoaModal #drpChiefComplaint");
                }

            })

            modal.find("#drpDiagnosis").on("change", function () {
                if (modal.find("#drpDiagnosis").val() == "OTHERS") {
                    modal.find(".specify-chief-diagnosis").removeClass("d-none");
                }
                else {
                    modal.find(".specify-chief-diagnosis").addClass("d-none");
                }

                if (_this.vars.validator) {
                    _this.vars.validator.element("#createRequestLoaModal #drpDiagnosis");
                }
            })

            

            modal.find("#drpReasonForRequest").on("change", function () {
                let selectedVal = modal.find("#drpReasonForRequest option:selected").text();

                if (selectedVal.includes("LABORATORY")) {
                    //$('#createRequestLoaModalProcedures').modal('show'); //Choose a laboratory exam procedure
                    $('#createRequestLoaModalAttachmentLedger').modal('show');
                }

                if (selectedVal.includes("OTHERS")) {
                    modal.find(".specify-other-reason").removeClass("d-none");
                }
                else {
                    modal.find(".specify-other-reason").addClass("d-none");
                }

                if (_this.vars.validator) {
                    _this.vars.validator.element("#createRequestLoaModal #txtDoctorName");
                    _this.vars.validator.element("#createRequestLoaModal #drpReasonForRequest");
                }
            })

            modal.find("#txtSpecifyChiefComplaint").on('input', function () {
                if (_this.vars.validator) {
                    _this.vars.validator.element("#createRequestLoaModal #drpChiefComplaint");
                }
            })

            modal.find("#viewTermsAndCondition2").click(e => {
                SwalYes({
                    title: `MI Healthcare Provider Portal Terms & Conditions`,
                    type: "info",
                    html: `
                            <p style="text-align: justify">
                                <strong>Data Privacy:</strong>
                                Ang seguridad ng personal na impormasyon ng aming mga miyembro ay aming prayoridad. Pinoprotektahan namin ang impormasyong ito sa pamamagitan ng pagpapanatili ng mga pisikal, teknikal at organisasyunal na hakbang alinsunod sa Data Privacy Act of 2012 at iba pang mga legal na alituntunin, at sa pamamagitan ng pagsunod sa mga pinakamahusay na kasanayan sa data security.
                            </p>
                            <p style="text-align: justify">
                                <strong>Access to Clinic and Hospital Data:</strong>
                                Ang anumang personal at sensitibong personal na impormasyon, kabilang ang mga medical records, laboratory results, diagnosis, treatment records, at iba pang impormasyong makukuha o maa-access mula sa mga clinics at hospitals, ay dapat ituring na mahigpit na confidential. Ang naturang impormasyon ay maaari lamang i-access, gamitin, at iproseso ng mga awtorisadong personnel at para lamang sa lehitimong layunin na pinahihintulutan ng MHI at ng naaangkop na batas.
                            </p>
                            <p style="text-align: justify">
                                Mahigpit na ipinagbabawal ang pagbabahagi, pagkopya, pag-download, pagkuha, pagsisiwalat, o anumang uri ng pagpapasa ng naturang impormasyon sa sinumang hindi awtorisadong tao o third party, maliban kung ito ay may kaukulang pahintulot ng pasyente o miyembro o hayagang pinahihintulutan o hinihingi ng batas. Ang mga taong binigyan ng access sa naturang impormasyon ay may obligasyong panatilihin itong confidential at tiyaking hindi ito maa-access o maibabahagi sa mga taong walang kaukulang awtorisasyon.
                            </p>
                            <p style="text-align: justify">
                                Kung may mga katanungan o alalahanin tungkol sa iyong impormasyon at/o kung paano namin pinoproseso ang iyong personal na data, maaaring bisitahin ang <a href="https://www.mihealthcare.com.ph" target="_blank" rel="noopener noreferrer">www.mihealthcare.com.ph</a> o makipag-ugnayan sa amin sa pamamagitan ng pagpapadala ng email sa <a href="mailto:dpo.mhi@pioneer.com.ph">dpo.mhi@pioneer.com.ph</a> o pagtawag sa +63 2 8812 7777 mula 8:30 ng umaga hanggang 5:30 ng gabi, mula Lunes hanggang Biyernes.
                            </p>
                            <p style="text-align: justify">
                                <strong>Confidentiality Notice:</strong>
                                Ang MHI ay hindi magbubunyag ng anumang impormasyong mula sa pagsusuri ayon sa probisyon ng Data Privacy Act. Gayundin, ginagarantiya ng MHI na ang impormasyong maaaring tumukoy sa iyo ay mananatiling confidential at ibubunyag lamang nang may pahintulot mo o ayon sa hinihingi ng batas.
                            </p>
                            <p style="text-align: justify">
                                <strong>Undertakings:</strong>
                                Kinikilala ko na ang lahat ng mga procedures na nakalagay sa dokumentong ito ay nagawa na. Pinapangako ko na babayaran ang anumang procedure at professional fees na hindi sinasaklaw ng aking benepisyo at mga probisyon ng MHI. Ang MHI ay walang pananagutan kung sakaling ako ay kinakailangang magbayad na hindi sakop sa aking benepisyo (i.e., exclusions, hindi covered na benepisyo, atbp.).
                            </p>
                            `,
                    confirmButtonText: "Ok",
                    width: '50%'
                }, function () { });
                return;
            });
        },
        plotData: async function () {
            let _this = Create;
            let modal = _this.modal

            _this.vars.providerDetails = await _this.getProviderDetails();

            modal.find("#lblCompanyName").text(_this.vars.selectedMember.companyname);
            modal.find("#lblMemberID").text(_this.vars.selectedMember.memberno);
            modal.find("#lblMemberName").text(_this.vars.selectedMember.membername);
            modal.find("#lblRequisitionAt").text(_this.vars.providerDetails.streetaddress);
            modal.find("#lblRequisitionAtCityProvince").text(_this.vars.providerDetails.cityname + ", " + _this.vars.providerDetails.provincename);
            modal.find("#lblScheduledOn").text(moment().format('MMMM DD, YYYY'));
            
        },
        modalEvents: function () {
            let _this = Create;
            let modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #createRequestLoaModal');
                    return;
                }
                try {
                    _this.vars.modalProps = e.relatedTarget.modalProps;
                    _this.vars.selectedMember = e.relatedTarget.modalProps.memberData;

                    _this.plotData();

                    let init = async function () {
                        await dropdowns.reasonforrequest(modal.find('#drpReasonForRequest'), "SELECT REASON FOR REQUEST", "");

                    }();


                    unBlockUi(modal.find(".modal-content"));
                }
                catch (err) {
                    debugError(err);
                }

            });

            modal.on('shown.bs.modal', async function (e) {

              
            });

            modal.on('hide.bs.modal', async function (e) {
                _this.resetQuerySource();
            });

        },
        wizardEvents: function () {
            let _this = Create;
            let modal = _this.modal;
            let form = modal.find("#frmCreateRequestLoa");

            let currentStep = 1;
            let wizard = _this.vars.wizard;

            wizard.on('change', function (wizardObj) {
                KTUtil.scrollTop();

                currentStep = wizardObj.currentStep;

                let reasonForRequest = modal.find("#drpReasonForRequest option:selected").text();

                switch (currentStep) {
                    case 1:
                        modal.find(".input-reason-request").addClass("d-none");
                        modal.find("#lblWizardTitle").text("Choose a reason for this request");

                        modal.find(".specify-chief-diagnosis").addClass("d-none");
                        modal.find(".specify-chief-complaints").addClass("d-none");

                        modal.find("#drpDiagnosis").selectpicker("val", "");
                        modal.find("#drpChiefComplaint").selectpicker("val", "");

                        break;
                    case 2:
                        modal.find(".input-chief-complaint").addClass("d-none");
                        form.trigger('member:reasonrequest');

                        if (reasonForRequest.includes("LABORATORY")) {
                            modal.find("#lblWizardTitle").text("Choose Diagnosis");
                            modal.find(".chief-complaint-caption").text("Diagnosis");

                            modal.find(".chief-complaints").addClass("d-none");
                            modal.find(".diagnosis").removeClass("d-none");

                        } else {
                            modal.find("#lblWizardTitle").text("Choose Chief Complaint");
                            modal.find(".chief-complaint-caption").text("Chief Complaint");

                            modal.find(".chief-complaints").removeClass("d-none");
                            modal.find(".diagnosis").addClass("d-none");
                        }
                        break;
                    case 3:
                        modal.find(".input-doctor-name").addClass("d-none");
                        

                        if (reasonForRequest.includes("CONSULT")) {
                            modal.find("#lblWizardTitle").text("Choose Doctor Name (Required)");
                            modal.find("#txtDoctorName").closest("div.caret-container").addClass("mas-required");

                            form.trigger('member:chiefcomplaint');
                            setDoctorName();

                        } else {
                            modal.find("#lblWizardTitle").text("Choose Doctor Name (Optional)");
                            modal.find("#txtDoctorName").closest("div.caret-container").removeClass("mas-required");

                            form.trigger('member:diagnosis');
                            setDoctorName();
                        }

                        function setDoctorName() {
                            if (parseInt(global_state.usertype) == 1 || parseInt(global_state.usertype) == 4) {
                                modal.find('#txtDoctorName').attr("disabled", true);
                                let doctorname = global_state.doctorname == "" ? "" : global_state.doctorname.trim();

                                modal.find("#txtDoctorName").val(doctorname);

                                //modal.find('#txtDoctorName').trigger('typeahead:disabled', { value: doctorname, isresetvisible: false });
                                modal.find("#hiddenSearchDoctorcode").val(global_state.doctorcode);
                                modal.find("#btnResetSearchDoctor").addClass("d-none");
                                

                                modal.find(".tt-suggestion").remove();
                                modal.find(".ta-moreresults").remove();
                            } else {
                                modal.find("#btnResetSearchDoctor").addClass("d-none");
                                modal.find("#txtDoctorName").removeAttr("disabled").css("background-color", "white");
                                modal.find("#hiddenSearchDoctorcode").val(0);
                            }
                        }

                        
                        break;
                    case 4:
                        form.trigger('member:doctorname');
                        modal.find("#lblWizardTitle").text("LOA Request Summary");
                        break;
                }
            })

            wizard.on('beforeNext', function (wizardObj) {
                switch (wizardObj.currentStep) {
                    case 1:
                        if (_this.vars.validator.form() === false) {
                            wizardObj.stop();
                        }

                        //if (procedurelist.length == 0) {
                        //    let reasonForRequest = modal.find("#drpReasonForRequest option:selected").text();

                        //    if (reasonForRequest.includes("LABORATORY")) {
                        //        wizardObj.stop();
                        //        $('#createRequestLoaModalProcedures').modal('show');
                        //    }
                        //}

                        break;
                    case 2:
                    case 3:
                        if (_this.vars.validator.form() === false) {
                            wizardObj.stop();
                        } 
                        break;
                }
            });

        },
        getProviderDetails() {

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'get-provider-profile').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                        }
                    }
                );
            });
        },
        validationAndSave: function () {
            let _this = Create;
            let modal = _this.modal;
            let formDiscussions = modal.find('#frmCreateRequestLoa');

            $.validator.addMethod("withDoctorCode", function (value, element) {
                const _doctorcode = parseInt(modal.find("#hiddenSearchDoctorcode").val());
                const isConsultationReq = parseInt(modal.find("#drpReasonForRequest").val()) == 18;

                if (isConsultationReq) {
                    return _doctorcode !== 0;
                }

                return true;
            }, "Please specify Doctor Name.");

            _this.vars.validator = formDiscussions.validate({
                debug: false,
                errorElement: "small",
                errorClass: "border-danger text-danger",
                rules: {
                    dateofvisit: {
                        required: function () {
                            return true;
                        },
                    },
                    doctorname: {
                        //required: function () {
                        //    const _doctorcode = parseInt(modal.find("#hiddenSearchDoctorcode").val());

                        //    if (_doctorcode === 0) {
                        //        return true;
                        //    }

                        //    if (parseInt(modal.find("#drpReasonForRequest").val()) == 18 || parseInt(modal.find("#drpReasonForRequest").val()) == 2079) {
                        //        return true;
                        //    }

                        //    return false;
                        //},
                        withDoctorCode: true
                    },
                    amount: {
                        required: function () {
                            return true;
                        },
                        min: function () {
                            return 1;
                        },
                        normalizer(value) {
                            return value.replace(/,/g, "");
                        }
                    },
                    loaconcernno: {
                        required: function () {
                            return true;
                        },
                    },
                    icdno: {
                        required: function () {
                            return true;
                        },
                    },

                    chiefcomplaint: {
                        required: function () {
                            let reasonForRequest = modal.find("#drpReasonForRequest option:selected").text();
                            return !reasonForRequest.includes("LABORATORY");
                        },
                    },
                    diagnosis: {
                        required: function () {
                            let reasonForRequest = modal.find("#drpReasonForRequest option:selected").text();
                            return reasonForRequest.includes("LABORATORY");
                        },
                    },
                    specifyChiefComplaint: {
                        required: function () {
                            if (modal.find("#drpChiefComplaint option:selected").val() == 'OTHERS') {
                                return true;
                            }
                            return false;
                        },
                    },
                    specifyDiagnosis: {
                        required: function () {
                            if (modal.find("#drpDiagnosis option:selected").val() == 'OTHERS') {
                                return true;
                            }
                            return false;
                        },
                    },

                },
                messages: {
                    dateofvisit: 'Please specify Date of Visit.',
                    /*doctorcode: 'Please specify Doctor Name.',*/
                    amount: 'Please specify Amount.',
                    loaconcernno: 'Please specify  Reason for Request.',
                    icdno: 'Please specify Chief Complaint.',
                    chiefcomplaint: 'Please specify Chief Complaint.',
                    diagnosis: 'Please specify Diagnosis.',
                    specifyChiefComplaint: 'Please specify Chief Complaint.',
                    specifyDiagnosis: 'Please specify Diagnosis.',
                },
                errorPlacement: function (error, element) {
                    element = modal.find(element);
                    let n = element.attr("name");

                    error.addClass('text-danger').insertAfter(element.parent());
                    element.next().addClass('border-danger');
                },
                unhighlight: function (element, error) {

                    element = modal.find(element);
                    let n = element.attr("name");


                    if (n == "icdno" || n == "loaconcernno") {
                        element.next().removeClass('border-danger');
                        element.removeClass('border-danger text-danger');
                    } else {
                        element.removeClass('border-danger text-danger');
                        element.removeClass('input.border-danger');
                    }


                },
                submitHandler: function (form) {
                    save();
                }
            });

            function save() {
                blockUi(modal.find(".modal-content"));
                let memberName = _this.vars.modalProps.memberData.membername;

                let procedures = procedurelist.map(function (a) {
                    return a.description
                })


                let remarks = "", admittingtext = "";

                if (modal.find("#drpChiefComplaint option:selected").val() == "OTHERS") {
                    remarks = modal.find("#txtSpecifyChiefComplaint").val();
                } else {
                    remarks = modal.find("#txtSpecifyDiagnosis").val();
                }

                if (modal.find("#drpReasonForRequest option:selected").text().includes("LABORATORY")) {

                    admittingtext = modal.find("#drpDiagnosis option:selected").val()

                    if (admittingtext == "OTHERS") {
                        admittingtext =  modal.find("#txtSpecifyDiagnosis").val();
                    }

                } else {

                    admittingtext = modal.find("#drpChiefComplaint option:selected").val()

                    if (admittingtext == "OTHERS") {
                        admittingtext = modal.find("#txtSpecifyChiefComplaint").val();
                    }
                }


                let postData = {
                    deviceloacode: 0,
                    memberCode: _this.vars.selectedMember.membercode,
                    //dateAvailed: convertDateMMDDYYYY(modal.find("#txtDateOfVisit").val()),
                    dateAvailed: moment().format('MM/DD/YYYY'),
                    loaAmount: stringToParseFloat(modal.find("#txtAmount").val()),
                    remarks: remarks,
                    loaConcernNo: modal.find("#drpReasonForRequest option:selected").val(),
                    doctorcode: parseInt(modal.find("#hiddenSearchDoctorcode").val()),
                    doctorname: modal.find("#txtDoctorName").val(),
                    cptno: modal.find("#drpChiefComplaint option:selected").val(),
                    procedures: procedures.join(","),
                    admittingtext: admittingtext,
                    lprocedures: procedures.join(","),
                    ladmittingtext: remarks,
                    categcode: 0,
                    base64: "",
                    othersreason: modal.find("#txtSpecifyOtherReason").val()
                }

                $.ajax({
                    type: "POST",
                    url: urlSetter.replace('Action', 'save-request-loa').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'), 
                    data: postData
                }).done(async res => {
                    if (res.hasOwnProperty('data')) {

                        await saveAttachment(res.data["item1"]);

                        await saveDiscussion(memberName, res.data["item1"], _this.vars.selectedMember.membercode);

                    } else {
                        ApiErrorException(res);
                    }

                    unBlockUi(modal.find(".modal-content"));

                    $('a[data-target="#tabRequestLoa"]').trigger('click');

                }).fail( res =>{
                    ApiErrorException(response);

                });
            }

            function saveDiscussion(membername, loacode, membercode) {

                let postData = {
                    loacode: loacode,
                    membercode: membercode,
                    discussion: 'Welcome to MI Healthcare chat room, if you are not receiving a response for more than 5 minutes, please call our customer care representatives to immediately assist you.',
                }

                $.ajax({
                    type: 'POST',
                    url: urlSetter.replace('Action', 'save-discussions-mas').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    data: postData
                }).done(res => {
                    if (res.hasOwnProperty('data')) {
                        toastrSuccess(`Request LOA successfully created for  ${membername}`);
                        $("#tabDashboard").find("#btnResetQuery").trigger("click");
                        modal.modal('hide');
                        $("#inquiryModal").modal("hide");

                        $('a[data-target="#tabRequestLoa"]').trigger('click');
                    } else {
                        ApiErrorException(res);
                    }
                }).fail(res => {
                    ApiErrorException(res);
                }).always(function (res, textStatus, xhr) {
                    unBlockUi(modal.find(".modal-content"));
                });
            }

            function saveAttachment(loacode) {

                $.each(attachmentlist, function (key, val) {

                    let postData = {
                        loacode: loacode,
                        membercode: _this.vars.selectedMember.membercode,
                        categcode: val.categcode,
                        base64:  val.url.split(',')[1],
                        filetype: val.filetype.toUpperCase()
                    }

                    $.ajax({
                        type: 'POST',
                        url: urlSetter.replace('Action', 'save-attachment').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                        data: postData
                    }).done(res => {
                        if (res.hasOwnProperty('data')) {
                            $("#tabDashboard").find("#btnResetQuery").trigger("click");
                            modal.modal('hide');
                            $("#inquiryModal").modal("hide");

                            $('a[data-target="#tabRequestLoa"]').trigger('click');
                        } else {
                            ApiErrorException(res);
                        }
                    }).fail(res => {
                        ApiErrorException(res);
                    }).always(function (res, textStatus, xhr) {
                        unBlockUi(modal.find(".modal-content"));
                    });
                });

            }

        },
        resetQuerySource: function () {
            let _this = Create;
            let modal = _this.modal;
            let frmCreateRequestLoa = modal.find('#frmCreateRequestLoa');

            modal.find("#selectedProcedures").empty();
            modal.find("#selectedDiagnosis").empty();

            modal.find('input[type=text]').val("");
            modal.find('textarea').val("");
            modal.find('input[type=hidden]').val("0");
            modal.find('select.bootstrap-select').each(function (i, el) {
                $(el).selectpicker('val', $(el).find('option:first').val());
            });
            //modal.find('#txtDoctorName').trigger('typeahead:enabled', { value: "" });
            //modal.find("#txtDoctorName").val("").attr("disabled", "disabled").css("background", "transparent");

            modal.find("#btnResetSearchDoctor").trigger("click");

            modal.find(".specify-chief-complaints").addClass("d-none");
            modal.find(".specify-chief-diagnosis").addClass("d-none");
            modal.find(".procedures-container").addClass("d-none");
            modal.find(".procedures").addClass("d-none");
            //modal.find('#txtDoctorName').removeClass("bg-secondary");


            modal.find("#lblConfirmDownload").removeClass("kt-checkbox--solid");

            modal.find('#txtSelectedProcedures').val("");

            _this.vars.selectedMember = null;
            _this.vars.selectedDoctor = null;

            _this.vars.selectedcpt = [];
            _this.vars.cptno = [];
            _this.vars.cptname = [];

            modal.find(".input-reason-request").addClass("d-none");
            modal.find(".input-chief-complaint").addClass("d-none");
            modal.find(".input-doctor-name").addClass("d-none");

            _this.vars.wizard.goFirst();

            attachmentlist = [];
            procedurelist = [];

            formUtil.resetSaveForm(frmCreateRequestLoa, _this.vars.validator);

        },
        init() {
            Create.modalEvents();
            Create.modalInputs();
            Create.validationAndSave();
            Create.wizardEvents();
        }
    }

    let resetDropdown = async (dropdownName) => {
        switch (dropdownName) {
            case "REQUEST":
                return await dropdowns.reasonforrequest(Create.modal.find('#drpReasonForRequest'), "SELECT REASON FOR REQUEST", "");
        }
    }

    let CreateProcedures = {
        modal: $('#createRequestLoaModalProcedures'),
        vars: {
            modalProps: null,
            dt: null,
            otherProcedures: "",
            validator: null,
        },
        modalInputs: function () {
            let _this = CreateProcedures;
            let modal = _this.modal;

            modal.find("#btnSave").on("click", function () {

                if (procedurelist.length == 0) {
                    toastrError("Please select procedure");
                    return;
                }

                modal.modal("hide");

                //setTimeout(function () {
                //    if (Create.vars.wizard.currentStep != 2) {
                //        $("#createRequestLoaModal").find("#btnWizardNext").trigger("click");
                //    }
                //}, 500)

                $('#createRequestLoaModalAttachmentLedger').modal('show');

            })

            modal.find("#btnCancel").on("click", function () {
                procedurelist = [];
            })
        },
        modalEvents: function () {
            let _this = CreateProcedures;
            let modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
           
            });

            modal.on('shown.bs.modal', async function (e) {
                attachmentlist = [];
                procedurelist = [];

                if (_this.vars.dt) {
                    _this.vars.dt.reload();
                } else {
                    _this.dtProcedures();
                }
            });

            modal.on('hide.bs.modal', async function (e) {
                _this.vars.otherProcedures = "";
            });

        },
        dtProcedures() {
            let _this = CreateProcedures;
            let modal = _this.modal;
            let dtContainer = function () {
                return modal.find('#dtProcedures');
            }

            let datatable = function () {

                if (dtContainer().length === 0) {
                    return;
                }

                _this.vars.dt = dtContainer().KTDatatable({
                    data: {
                        type: 'remote',
                        source: {
                            read: {
                                url: urlSetter.replace('Action', 'procedures').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                                method: "POST", // POST keeps pagination[...] out of the URL (OCI WAF rule 942432 blocks it in ARGS_NAMES)
                                params: {
                                    description: "",
                                },
                                map: function (raw) {

                                    let detno = Math.max.apply(Math, raw.data.map(function (o) { return o.detno; }))
                                    let otherProcedures = _this.vars.otherProcedures == "" ? "" : " : " + _this.vars.otherProcedures;

                                    let objOthers = {
                                        amount:0,
                                        createdby:0,
                                        createdbyname:"",
                                        datecreated: "",
                                        description: "OTHERS" + otherProcedures,
                                        detno: detno + 1
                                    } 

                                    raw.data.push(objOthers);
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
                    toolbar: dtOptions.toolbar,
                    sortable: false,
                    pagination: false,
                    rows: {
                        autoHide: false,
                        beforeTemplate: function (row, data, index) {
                            $(row).prop('rowData', data);
                            $(row).attr('tabindex', 0);
                        },
                        afterTemplate: function (row, data, index) {
                            $(row).prop('rowData', data);
                            $(row).find('.dropdown-menu').prop('rowData', data);

                            dt_rowtabindex({
                                row: row
                            });

                            $(row).find('td:first-child input[type="checkbox"]').on('click', function (e) {

                                if ($(this).is(':checked')) {

                                    procedurelist.push(data);

                                    if (data.description.includes("OTHERS")) {
                                        $('#createRequestLoaModalOtherProcedures').modal('show', {
                                            modalProps: {
                                                saveCallback: function (otherprocedures) {

                                                    _this.vars.otherProcedures = otherprocedures;
                                                    let detno = Math.max.apply(Math, procedurelist.map(function (o) { return o.detno; }))
                                                    let sProcedurelist = procedurelist.filter(function (a) {
                                                        return a.description.includes("OTHERS");
                                                    })

                                                    let objOthers = {
                                                        amount: 0,
                                                        createdby: 0,
                                                        createdbyname: "",
                                                        datecreated: "",
                                                        description: "OTHERS - " + otherprocedures.toUpperCase(),
                                                        detno: sProcedurelist[0]["detno"] 
                                                    } 

                                                    procedurelist = procedurelist.filter(function (a) {
                                                        return !a.description.includes("OTHERS");
                                                    })

                                                    procedurelist.push(objOthers);


                                                    if (_this.vars.dt) {
                                                        _this.vars.dt.reload();
                                                    } else {
                                                        _this.dtProcedures();
                                                    }


                                                }
                                            }
                                        });
                                        
                                    } 

                                    

                                } else {
                                    procedurelist = procedurelist.filter(function (a) {
                                        return a.detno != data.detno
                                    })
                                }
                            })

                        },
                    },
                    columns: [
                        {
                            field: 'rowmarker',
                            title: '',
                            width: 50,
                            textAlign: 'center',
                            sortable: false,
                            selector: true,
                            template(row) {
                                let _checked = "";

                                const _existingprocedure = $.grep(procedurelist, function (e) {
                                    return e.detno == row.detno;
                                });

                                if (_existingprocedure.length > 0) {
                                    _checked = `checked="checked"`;
                                }

                                return `
                                <label class="kt-checkbox kt-checkbox--single kt-checkbox--bold kt-checkbox--warning">
                                    <input type="checkbox" class="cb-members row-checkbox" ${_checked}>
                                    <span class="m-2"></span>
                                </label>`;

                            }
                        },
                        {
                            field: 'description',
                            title: 'Procedure Name',
                            template(row) {
                                return row.description.toUpperCase();
                            }
                        },
                    ]
                });

                _this.vars.dt.on('kt-datatable--on-init', e => {
                    dtContainer().prop('isKDatatable', true);

                    //unBlockUi(dtContainer().parent());
                });

                _this.vars.dt.on('kt-datatable--on-layout-updated', function () {
                    dtContainer().prop('isKDatatable', true);
                    dtContainer().fadeIn(250, function () {
                        unBlockUi(dtContainer().parent());
                    });

                    _this.vars.dt.find('thead tr th label:nth-child(' + 1 + ')').remove();


                });

            };

            datatable();

        },
        init() {
            CreateProcedures.modalInputs();
            CreateProcedures.modalEvents();
        }
    }

    let CreateOtherProcedures = {
        modal: $('#createRequestLoaModalOtherProcedures'),
        vars: {
            modalProps: null,
            
        },
        modalInputs: function () {
            let _this = CreateOtherProcedures;
            let modal = _this.modal;
            let form = modal.find("#frmCreateRequestLoaOtherProcedures");


            modal.find('#btnSubmit').click(e => {
                e.stopImmediatePropagation();

                form.submit();
            });

        },
        modalEvents: function () {
            let _this = CreateOtherProcedures;
            let modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {

            });

            modal.on('shown.bs.modal', async function (e) {
                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #createRequestLoaModalOtherProcedures');
                    return;
                }
                try {
                    _this.vars.modalProps = e.relatedTarget.modalProps;

                }
                catch (err) {
                    debugError(err);
                }
            });

            modal.on('hide.bs.modal', async function (e) {
                modal.find("#txtOtherProcedures").val("");
            });

        },
        validationAndSave: function () {
            let _this = CreateOtherProcedures;
            let modal = _this.modal;
            let formDiscussions = modal.find('#frmCreateRequestLoaOtherProcedures');

            _this.vars.validator = formDiscussions.validate({
                debug: false,
                errorElement: "small",
                errorClass: "border-danger text-danger",
                rules: {
                    otherprocedures: {
                        required: function () {
                            return true;
                        },
                    },
                },
                messages: {
                    otherprocedures: 'Please specify Other Procedures.',
                },
                errorPlacement: function (error, element) {
                    element = modal.find(element);
                    let n = element.attr("name");

                    error.addClass('text-danger').insertAfter(element.parent());
                    element.next().addClass('border-danger');
                },
                unhighlight: function (element, error) {

                    element = modal.find(element);
                    let n = element.attr("name");

                    element.removeClass('border-danger text-danger');
                    element.removeClass('input.border-danger');

                },
                submitHandler: function (form) {
                    if (typeof _this.vars.modalProps.saveCallback == "function") {
                        _this.vars.modalProps.saveCallback(modal.find("#txtOtherProcedures").val());
                        modal.modal("hide");
                    }

                }
            });


        },
        init() {
            CreateOtherProcedures.modalInputs();
            CreateOtherProcedures.modalEvents();
            CreateOtherProcedures.validationAndSave();
        }
    }

    let isAddAttachmentModalShown = false;

    let AttachmentLedger = {
        modal: $('#createRequestLoaModalAttachmentLedger'),
        vars: {
            modalProps: null,
            dt: null,
            isDtAlreadyReloaded: null,
        },
        modalInputs: function () {
            let _this = AttachmentLedger;
            let modal = _this.modal;

            modal.find("#btnAddAttachment").on("click", function () {
                isAddAttachmentModalShown = true;
                modal.modal("hide");

                $('#createRequestLoaModalAttachments').modal('show', {
                    modalProps: {
                        saveCallback: function (categcode,categname,file, filetype) {

                            let attachment = {
                                detno: attachmentlist.length + 1,
                                categname: categname,
                                categcode: categcode,
                                url: file,
                                filetype: filetype
                            }
                            attachmentlist.push(attachment);
                         
                           
                        }
                    }
                });

            });

            modal.find("#btnSave").on("click", function () {
                if (attachmentlist.length == 0) {
                    toastrError("Please add attachments");
                    return;
                }
                modal.modal("hide");

                setTimeout(function () {
                    if (Create.vars.wizard.currentStep != 2) {
                        //Create.vars.wizard.goTo(2);

                        $("#createRequestLoaModal").find("#btnWizardNext").trigger("click");
                    }

                    isAddAttachmentModalShown = false;
                }, 500)

            })

            modal.find("#btnAttachmentCancel").on("click", function () {
                modal.modal("hide");
                isAddAttachmentModalShown = false;
                //modal.modal("hide");
                //await resetDropdown("REQUEST");
                //isAddAttachmentModalShown = false;
            })
        },
        modalEvents: function () {
            let _this = AttachmentLedger;
            let modal = _this.modal;

            modal.on('show.bs.modal', async function (e) {
                //if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                //    debugError('DEBUG: No modal props was given to #createRequestLoaModalAttachmentLedger');
                //    return;
                //}
                //try {
                   
                //}
                //catch (err) {
                //    debugError(err);
                //}

            });

            modal.on('shown.bs.modal', async function (e) {
      
                if (_this.vars.isDtAlreadyReloaded) {
                    _this.vars.dt.originalDataSet = attachmentlist;
                    _this.vars.dt.reload();
                } else {
                    _this.dtAttachment();
                }
            });


            modal.on('hide.bs.modal', async function (e) {
                if (attachmentlist.length === 0 && isAddAttachmentModalShown == false) {
                    await resetDropdown("REQUEST");
                }
            });

        },
        dtAttachment() {
            let _this = AttachmentLedger;
            let modal = _this.modal;
            let dtContainer = function () {
                return modal.find('#dtAttachmentLedger');
            }

            _this.vars.dt = dtContainer().KTDatatable({
                data: {
                    type: 'local',
                    source: attachmentlist,
                    pageSize: 20,
                    serverPaging: true,
                    serverFiltering: true,
                    serverSorting: false,
                    saveState: {
                        cookie: false,
                        webstorage: false
                    }
                },
                layout: dtOptions.layout({ height: 350, minHeight: 350 }),
                sortable: false,
                pagination: true,
                rows: {
                    autoHide: false,
                    beforeTemplate: function (row, data, index) {
                        $(row).attr('id', data.bracketno);
                        $(row).attr('tabindex', 0);


                    },
                    afterTemplate: function (row, data, index) {
                        let dp = $(row).find('[data-field="Options"]');
                        dt_rowtabindex({
                            row: row,
                            dropdowncells: [dp],
                        });

                        $(row).prop('rowData', data);
                        $(row).find('.dropdown-menu').prop('rowData', data);

                        $(row).find('a[title="Remove"]').on("click", async function (e) {

                            let isContinue = await swalConfirm(`Are you sure you want to remove this attachment?`);

                            if (!isContinue) {
                                return;
                            }

                            attachmentlist = attachmentlist.filter(function (a) {
                                return a.detno != data.detno
                            })

                            if (_this.vars.isDtAlreadyReloaded) {
                                _this.vars.dt.originalDataSet = attachmentlist;
                                _this.vars.dt.reload();
                            } else {
                                _this.dtAttachment();
                            }
                        });

                        $(row).find('a[title="View"]').on("click", async function (e) {
                            $('#loaRequestProfileViewImageModal').modal('show', {
                                modalProps: {
                                    categname: data.categname,
                                    url: data.url,
                                }
                            });
                        });

                       
                    }
                },
                columns: [
                    
                    {
                        field: 'view',
                        width: 50,
                        title: 'View',
                        textAlign: 'left',
                        template: function (row) {
                            return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="View Attachment">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md view-request-image" title="View">\
                                                <i class="la la-eye"></i>\
                                            </a>\
                                        </div>'
                        }
                    },
                    {
                        field: 'categname',
                        title: 'Category Name',
                        width: 500,
                        template: function (row) {
                            return row.categname
                        }
                    },
                    {
                        field: 'remove',
                        title: 'Remove',
                        width: 50,
                        textAlign: 'center',
                        template: function (row) {
                            return `
                                    <a href="javascript:;" class="btn btn-sm btn-clean btn-icon btn-icon-md remove-request-image" title="Remove">
                                        <span data-toggle="tooltip" data-placement="top" title="Remove">
                                            <i class="la la-trash text-danger"></i>
                                        </span>
                                    </a>`;
                        }
                    },
                ]
            })

            _this.vars.isDtAlreadyReloaded = true;

        },
        init() {
            AttachmentLedger.modalInputs();
            AttachmentLedger.modalEvents();
        }
    }

    let CreateAttachments = {
        modal: $('#createRequestLoaModalAttachments'),
        dropZone: null,
        vars: {
            modalProps: null,
        },
        modalInputs: function () {
            let _this = CreateAttachments;
            let modal = _this.modal;

            let dropdowns = function () {

                $.getJSON(
                    urlSetter.replace('Action', 'get-image-category').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    //{ searchkey: '' },
                    function (response) {
                        if (response.hasOwnProperty('data')) {
                            if (response.data.length === 0) {
                            } else {
                                modal.find('#drpAttachmentType').empty();
                                modal.find('#drpAttachmentType').append($('<option>', { value: '0', text: 'SELECT IMAGE CATEGORY' }));
                                for (let i = 0; i < response.data.length; i++) {
                                    modal.find('#drpAttachmentType').append($('<option>', { value: response.data[i].categcode, text: response.data[i].description }));
                                    modal.find('#drpAttachmentType').selectpicker('refresh');
                                }

                            }
                        } else {
                        }
                    }
                );

            }();

            modal.find("#drpAttachmentType").on("change", function () {
                if (parseInt(modal.find("#drpAttachmentType option:selected").val()) == 0) {
                    modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").addClass("border-danger");
                    modal.find("#error-category").remove();
                    modal.find("#drpAttachmentType").next().parent().after(`<small id="error-category" class="text-danger">Please Specify Image Category.</small>`);
                } else {
                    modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").removeClass("border-danger");
                    modal.find("#error-category").remove();
                }
            })

        },
        modalEvents: function () {
            let _this = CreateAttachments;
            let modal = _this.modal;
            let form = modal.find("#formUploadRequestLOA");

            modal.on('show.bs.modal', async function (e) {
                _this.vars.modalProps = e.relatedTarget.modalProps;
            });

            modal.on('shown.bs.modal', async function (e) {
                modal.find('#btnUploadAttachmentCancel').on('click', async function (e) {
                    modal.modal("hide");
                    await resetDropdown("REQUEST");
                    isAddAttachmentModalShown = false;
                });

                _this.modalInputs();
            });

            modal.on('hidden.bs.modal', async function (e) {
                
            });

            modal.on('hide.bs.modal', async function (e) {
                if (_this.dropZone !== null) {
                    _this.dropZone.removeAllFiles();
                }
            });

        },
        dzInit: function () {
            let _this = CreateAttachments;
            let modal = _this.modal;
            let form = modal.find("#formUploadRequestLOA");

           form.dropzone({
                url: urlSetter.replace('Action', 'upload-images').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                paramName: "file",
                maxFiles: 1,
                maxFilesize: 5,
                addRemoveLinks: true,
                autoProcessQueue: false,
                acceptedFiles: 'image/*',
                accept: function (file, done) {
                    done();
                },
                init: function () {
                    let elDZ = this;
                    _this.dropZone = elDZ;
                    this.on("addedfile", function () {

                        if (this.files[1] !== null) {
                            modal.find('.dz-message, .dz-success-mark, .dz-error-mark, .dz-size').hide();
                        }

                        if (!this.files[0].type.toString().includes("jpeg") && !this.files[0].type.toString().includes("png")) {
                            this.removeFile(this.files[0]);
                            modal.find('#ic_excel').hide();
                            modal.find('.dz-message, .dz-success-mark, .dz-error-mark, .dz-size').show();
                            toastrError('Only JPEG AND PNG files are allowed for upload.');
                        }

                    })

                    this.on("removedfile", function () {

                        modal.find('.dz-message').show();

                    })

                    this.on("success", function (response, data) {
                        if (response.status === "success") {
                            if (data.hasOwnProperty('data')) {

                                if (typeof _this.vars.saveCallback == "function") {
                                    _this.vars.saveCallback();
                                }

                                toastrSuccess('The image has been successfully uploaded.');
                                modal.modal('hide');
                            } else {
                                ApiErrorException(data);
                            }

                            unBlockUi(modal.find('.modal-body'));
                            elDZ.removeAllFiles();

                        }
                    })

                    this.on("processing", function (file) {


                    })

                    this.on("sending", function (file, xhr, formData) {
                        formData.append("loacode", _this.vars.selectedLoaRequest.loacode);
                        formData.append("membercode", _this.vars.selectedLoaRequest.membercode);
                        formData.append("categcode", parseInt(modal.find("#drpAttachmentType").val()));
                        blockUi(modal.find('.modal-body'), "Uploading...");
                    });

                    modal.find('#btnUploadAttachment').on('click', async function (e) {
                        e.stopImmediatePropagation();

                        let imgSrc = $("#createRequestLoaModalAttachments").find(".dz-image img").attr("src");
                        modal.find('#imgProfile').attr('src', imgSrc);
                        modal.find('#hfProfilePicture').val(imgSrc);

                        if (parseInt(modal.find("#drpAttachmentType option:selected").val()) == 0) {
                            modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").addClass("border-danger");
                            modal.find("#error-category").remove();
                            modal.find("#drpAttachmentType").next().parent().after(`<small id="error-category" class="text-danger">Please Specify Image Category.</small>`)
                            return;
                        } else {
                            modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").removeClass("border-danger");
                            modal.find("#error-category").remove();
                        }

                        if ($("#createRequestLoaModalAttachments").find('.dz-image').length == 0) {
                            toastrInfo("Please select file to upload.");
                            return;
                        }

                            let categname = modal.find("#drpAttachmentType option:selected").text()
                            let categcode =  modal.find("#drpAttachmentType option:selected").val()                            ;
                            let file = elDZ.files[0]["dataURL"];
                            let filetype = elDZ.files[0].name.split('.').pop();

                            _this.vars.modalProps.saveCallback(categcode, categname, file, filetype);

                            $('#createRequestLoaModalAttachmentLedger').modal('show', {
                                modalProps: {
                                    file: file,
                                    categcode: categcode,
                                    categname: categname,
                                    filetype: filetype,
                                  
                                }
                            });

                            modal.modal("hide");
                        
                    });
                }
            });
        },
        init() {

            CreateAttachments.dzInit();
            CreateAttachments.modalEvents();
        }
    }

    let AddImage = {
        modal: $('#loaRequestProfileAddImageModal'),
        dropZone: null,
        vars: {
            saveCallback: null,
            selectedLoaRequest: null,
        },
        modalInputs: function () {
            let _this = AddImage;
            let modal = _this.modal;

            let dropdowns = function () {

                $.getJSON(
                    urlSetter.replace('Action', 'get-image-category').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    //{ searchkey: '' },
                    function (response) {
                        if (response.hasOwnProperty('data')) {
                            if (response.data.length === 0) {
                            } else {
                                modal.find('#drpAttachmentType').empty();
                                modal.find('#drpAttachmentType').append($('<option>', { value: '0', text: 'SELECT IMAGE CATEGORY' }));
                                for (let i = 0; i < response.data.length; i++) {
                                    modal.find('#drpAttachmentType').append($('<option>', { value: response.data[i].categcode, text: response.data[i].description }));
                                    modal.find('#drpAttachmentType').selectpicker('refresh');
                                }

                            }
                        } else {
                        }
                    }
                );

            }();

            modal.find("#drpAttachmentType").on("change", function () {
                if (parseInt(modal.find("#drpAttachmentType option:selected").val()) == 0) {
                    modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").addClass("border-danger");
                    modal.find("#error-category").remove();
                    modal.find("#drpAttachmentType").next().parent().after(`<small id="error-category" class="text-danger">Please Specify Image Category.</small>`);
                } else {
                    modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").removeClass("border-danger");
                    modal.find("#error-category").remove();
                }
            })

        },
        modalEvents: function () {
            let _this = AddImage;
            let modal = _this.modal;
            let form = modal.find("#formUploadSystemUserProfileModal");

            modal.on('show.bs.modal', async function (e) {
                _this.vars.saveCallback = e.relatedTarget.modalProps.saveCallback;
                _this.vars.selectedLoaRequest = e.relatedTarget.modalProps.loaRequestData;
            });

            modal.on('shown.bs.modal', async function (e) {

                _this.modalInputs();
            });

            modal.on('hide.bs.modal', async function (e) {
                if (_this.dropZone !== null) {
                    _this.dropZone.removeAllFiles();
                }
            });

        },
        dzInit: function () {
            let _this = AddImage;
            let modal = _this.modal;
            let form = modal.find("#formUploadSystemUserProfileModal");

            form.dropzone({
                url: urlSetter.replace('Action', 'upload-images').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                paramName: "file",
                maxFiles: 1,
                maxFilesize: 5,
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
                        }

                        if (!this.files[0].type.toString().includes("jpeg") && !this.files[0].type.toString().includes("png")) {
                            this.removeFile(this.files[0]);
                            modal.find('#ic_excel').hide();
                            modal.find('.dz-message, .dz-success-mark, .dz-error-mark, .dz-size').show();
                            toastrError('Only JPEG AND PNG files are allowed for upload.');
                        }

                    }).on("removedfile", function () {

                        modal.find('.dz-message').show();

                    }).on("success", function (response, data) {
                        if (response.status === "success") {
                            if (data.hasOwnProperty('data')) {

                                if (typeof _this.vars.saveCallback == "function") {
                                    _this.vars.saveCallback();
                                }

                                toastrSuccess('The image has been successfully uploaded.');
                                modal.modal('hide');
                            } else {
                                ApiErrorException(data);
                            }

                            unBlockUi(modal.find('.modal-body'));
                            elDZ.removeAllFiles();

                        }
                    }).on("processing", function (file) {


                    }).on("sending", function (file, xhr, formData) {

                        let filetype = file.name.split('.').pop();;

                        formData.append("loacode", _this.vars.selectedLoaRequest.loacode);
                        formData.append("membercode", _this.vars.selectedLoaRequest.membercode);
                        formData.append("categcode", parseInt(modal.find("#drpAttachmentType").val()));
                        formData.append("filetype", filetype);
                        blockUi(modal.find('.modal-body'), "Uploading...");
                    });

                    modal.find('#btnUploadUserProfile').on('click', async function (e) {
                        e.stopImmediatePropagation();

                        let imgSrc = $("#loaRequestProfileAddImageModal").find(".dz-image img").attr("src");
                        modal.find('#imgProfile').attr('src', imgSrc);
                        modal.find('#hfProfilePicture').val(imgSrc);

                        if (parseInt(modal.find("#drpAttachmentType option:selected").val()) == 0) {
                            modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").addClass("border-danger");
                            modal.find("#error-category").remove();
                            modal.find("#drpAttachmentType").next().parent().after(`<small id="error-category" class="text-danger">Please Specify Image Category.</small>`)
                            return;
                        } else {
                            modal.find("#drpAttachmentType").next("button[data-toggle='dropdown']").removeClass("border-danger");
                            modal.find("#error-category").remove();
                        }

                        if ($("#loaRequestProfileAddImageModal").find('.dz-image').length == 0) {
                            toastrInfo("Please select file to upload.");
                            return;
                        }


                        let isContinue = await swalConfirm(`Are you sure you want to upload this Image?`);

                        if (!isContinue) {
                            return;
                        }

                        elDZ.processQueue();

                    });
                }
            });
        },
        init() {

            AddImage.dzInit();
            AddImage.modalEvents();
        }
    }

    return {
        init() {
            Ledger.init();
            Profile.init();
            ViewImage.init();
            Create.init();
            AddImage.init();
            CreateProcedures.init();
            CreateOtherProcedures.init();
            AttachmentLedger.init();
            CreateAttachments.init();
        }
    }
}();

$(document).ready(() => {
    RequestLoaLedger.init();

})