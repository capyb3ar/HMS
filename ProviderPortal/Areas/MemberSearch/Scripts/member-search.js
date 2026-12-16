const MemberEligibility = function () {

    let Ledger = {
        queryContainer: $('#containerMemberEligibility'),
        vars: {
            dt: null,
            modalProps: null,
            isInitial: false,
        },
        tabEvents() {
            let _this = Ledger,
                container = _this.queryContainer;

            container.find("#imgSearch").on("click", function () {
                container.find("#txtMemberName").focus();

            })
            container.find("#txtMemberName").on("keydown", function (event) {
                const inputValue = $(this).val();

                if ((event.key === "Enter" || event.keyCode === 13) && inputValue.trim() !== "") {
                    container.find("#containerWelcome").addClass("d-none");
                }
            });

        },
        querySource() {
            let _this = Ledger,
                container = _this.queryContainer;

            return {
                membername: container.find("#txtMemberName").val(),
            }
        },
        dtMemberEligibility() {
            let _this = Ledger,
                queryContainer = _this.queryContainer;

            let dtContainer = function () {
                return queryContainer.find('#dtMemberEligibility');
            };

            let datatable = function () {

                _this.vars.dt = dtContainer().KTDatatable({
                    data: {
                        type: 'remote',
                        source: {
                            read: {
                                url: urlSetter.replace('Action', 'get-members').replace('Controller', 'member-search-ledger').replace('Area', 'membersearch'),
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
                        height: $(window).height() - 400,
                        minHeight: $(window).height() * 0.5,
                        spinner: false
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


                        },
                    },
                    columns: [
                        //{
                        //    field: 'Actions',
                        //    width: 60,
                        //    title: '',
                        //    textAlign: 'center',
                        //    template: function (row) {
                        //        return '\
                        //        <div class="dropdown action-buttons" data-toggle="tooltip" data-placement="top" title="Options">\
                        //            <a class="btn btn-sm btn-clean btn-icon btn-icon-md" data-toggle="dropdown">\
                        //                <i class="la la-ellipsis-h"></i>\
                        //            </a>\
                        //            <div class="custom dropdown-menu dropdown-menu-left" style="z-index:10000;" data-account="true">\
                        //                <a class="dropdown-item create-request">Create Request </a >\
                        //                <a class="dropdown-item create-eligibility-only">Create Eligibility Only</a >\
                        //            </div>\
                        //        </div>\
                        //    ';
                        //    }
                        //},
                        //{
                        //    field: 'inquire',
                        //    title: '',
                        //    width: 80,
                        //    textAlign: 'center',
                        //    template: function (row) {
                        //        return `
                        //            <button href="#" class="btn btn-brand btn-sm p-1 inquire">
                        //                    VIEW
                        //            </a>`;
                        //    }
                        //},
                        {
                            field: 'inquire',
                            width: 100,
                            title: 'View',
                            textAlign: 'left',
                            template: function (row) {
                                return ' <div class="dropdown" data-toggle="tooltip" data-placement="top" title="Member Details">\
                                            <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md inquire">\
                                                <i class="la la-eye"></i>\
                                            </a>\
                                        </div>'
                            }
                        },
                        {
                            field: 'membername',
                            title: 'Member Name<br/>Member ID',
                            width: 300,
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
                            title: 'Account Name<br/>Agreement No.',
                            textAlign: 'left',
                            width: 500,
                            template: function (row) {
                                return '\
                                <div class="kt-user-card-v2" style = "margin-top:3px;" >\
                                    <div class="kt-user-card-v2__details">\
                                        <span class="kt-user-card-v2__name">'+ row.companyname + '</span> <br>\
                                        <span class="kt-user-card-v2__email kt-link">' + row.contractno + '</span>\
                                    </div>\
                                </div>';
                            }
                        },
                        {
                            field: 'statusname',
                            title: 'Member Status',
                            textAlign: 'center',
                            width: 120,
                            template: function (row) {
                                let status = {
                                    "ACTIVE": {
                                        color: "success",
                                        text: "text-white",
                                    },
                                    "INACTIVE": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "EXPIRED": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "FLOATER": {
                                        color: "warning",
                                        text: "text-white",
                                    },
                                    "ON-HOLD": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "LAPSED": {
                                        color: "warning",
                                        text: "text-white",
                                    },
                                    "UNPAID": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "TERMINATED": {
                                        color: "danger",
                                        text: "text-white",
                                    },
                                    "SUSPENDED": {
                                        color: "warning",
                                        text: "text-white",
                                    },


                                    "PENDING NEW": {
                                        color: "warning",
                                        text: "text-white",
                                    },
                                    "PENDING RENEWAL": {
                                        color: "warning",
                                        text: "text-white",
                                    },
                                    "DECEASED": {
                                        color: "warning",
                                        text: "text-white",
                                    },
                                    "": {
                                        color: "",
                                        text: "",
                                    },
                                }

                                return `<div class="badge badge-${status[row.statusname].color} ${status[row.statusname].text} w-100">${row.statusname}</span>`;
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
                        unBlockUi(dtContainer());
                    });

                    _this.dtEvents(dtContainer());

                });

            };

            blockUi(dtContainer());
            datatable();

        },
        dtEvents(dtContainer) {
            let _this = Ledger;

            dtContainer.find(".inquire").on("click", async function (e) {
                let data = $(e.currentTarget).closest('tr').prop('rowData');

                $('#inquiryModal').modal('show', {
                    modalProps: {
                        data: data,
                    }
                });
            });

            dtContainer.find(".create-eligibility-only").on("click", async function (e) {
                let data = $(e.currentTarget).closest('.dropdown-menu').prop('rowData');

                let isConfirm = await swalConfirm('Are you sure you want to Create Eligibility for this Member?')

                if (!isConfirm) {
                    return;
                }

                blockUi(dtContainer);

                $.ajax({
                    type: "POST",
                    url: urlSetter.replace('Action', 'save-member-eligibility').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                    data: {
                        membercode: data.membercode,
                        memberno: data.memberno,
                        membername: data.membername,
                        memberstatus: data.memberstatus,
                        compcode: data.compcode,
                        contractno: data.contractno,
                        companyname: data.companyname,
                    }
                }).done(res => {
                    if (res.hasOwnProperty('data')) {
                        toastrSuccess('Member Eligibility has been created.');
                        unBlockUi(dtContainer);
                        _this.vars.dt.reload();
                    } else {
                        ApiErrorException(res);
                    }

                });


            });

        },
        checkEligibilityStatus(membercode, dateavailed) {
            return new Promise((resolve) => {
                $.getJSON(
                    urlSetter.replace('Action', 'check-member-eligibility').replace('Controller', 'member-search-ledger').replace('Area', 'membersearch'),
                    {
                        membercode: membercode,
                        dateavailed: dateavailed,
                    },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data)
                        } else {
                            ApiErrorException(res);
                        }
                    }
                ).always(function () {

                });

            })
        },
        destroyKDatatable(datatable) {
            if ($(datatable).prop('isKDatatable')) {
                $(datatable).prop('isKDatatable', false);
                $(datatable).fadeOut('fast', function () {
                    let _datatable = $(datatable).KDatatable();
                    _datatable.destroy();
                });
            }
        },
        filter() {
            let _this = Ledger;
            let queryContainer = _this.queryContainer

            queryContainer.find('input[type="text"]').on('keydown', function (e) {
                if (e.which === 13) {
                    e.preventDefault();

                    if (parseInt(queryContainer.find("#labelIsDashboardAlreadyReloaded").html()) == 0) {
                        queryContainer.find("#containerWelcome").addClass("d-none");
                        queryContainer.find("#containerTable").removeClass("d-none");
                    } else {
                        queryContainer.find("#containerTable").removeClass("d-none");
                    }

                    FilterDataTable();

                }
            });

            queryContainer.find('#btnResetQuery').on('click', e => {
                queryContainer.find('input[type="text"]').val("");
                FilterDataTable();
            });

            function FilterDataTable() {
                if ($('#dtMemberEligibility').prop('isKDatatable')) {
                    localStorage.clear();

                    let paging = _this.vars.dt.getDataSourceParam("pagination");
                    paging.page = 1;

                    _this.vars.dt.setDataSourceParam("pagination", paging);

                    $('#dtMemberEligibility').KTDatatable().destroy();
                    let querySource = {
                        ..._this.querySource()
                    }
                    _this.dtMemberEligibility(querySource);
                }
            }
        },
        init() {

            Ledger.tabEvents();
            Ledger.dtMemberEligibility();
            Ledger.filter();
        }
    }

    let Inquiry = {
        modal: $('#inquiryModal'),
        vars: {
            selectedMember: null,
        },
        modalInputs: async function () {
            let _this = Inquiry,
                modal = _this.modal;

            //await _this.saveMemberEligibility();

            modal.find("#btnRequestLoa").on("click", async function (e) {
                e.stopImmediatePropagation();

                //blockUi(modal.find(".modal-content"));
                //let isCheckMemberEligibility = await _this.checkEligibilityStatus(_this.vars.selectedMember.membercode, moment().format("MM/DD/YYYY"));
                //unBlockUi(modal.find(".modal-content"));

                //if (isCheckMemberEligibility != "ACTIVE") {
                //    SwalYes({
                //        title: "Oops!",
                //        type: "information",
                //        html: '<div>You have selected a Member with a status that is no longer active, this app will not allow you to create or view LOA for this Member.</div><br /><div>Please contact Generali Alarm Center at:(02) 899-102-00, (02) 889-411-35”, (02) 858-066-00, 0917-8941-335(GLOBE), 0932-8671-136(SUN), 0939-9251-505(SMART) send us email at acinquiry@generali.com.ph, outpatientloa@generali.com.ph, inpatientloa@generali.com.ph.</div><div>If you have inquiries with regards to the status of this member.</div>',
                //        confirmButtonText: "Ok"
                //    }, function () { });
                //    return;
                //}

                if (_this.vars.selectedMember.statusname != "ACTIVE") {
                    toastrError(`The member selected is already ${_this.vars.selectedMember.statusname}. Attempt to request LOA is denied.`);
                    return;
                }


                $('#createRequestLoaModal').modal('show', {
                    modalProps: {
                        memberData: _this.vars.selectedMember,
                    }
                });
            })

        },
        checkEligibilityStatus: function (membercode, dateavailed) {
            return new Promise((resolve) => {
                $.getJSON(
                    urlSetter.replace('Action', 'check-member-eligibility').replace('Controller', 'member-search-ledger').replace('Area', 'membersearch'),
                    {
                        membercode: membercode,
                        dateavailed: dateavailed,
                    },
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data)
                        } else {
                            ApiErrorException(res);
                        }
                    }
                ).always(function () {

                });

            })
        },
        saveMemberEligibility: function () {
            let _this = Inquiry,
                modal = _this.modal;

            $.ajax({
                type: "POST",
                url: urlSetter.replace('Action', 'save-inquiry').replace('Controller', 'member-search-ledger').replace('Area', 'membersearch'),
                data: {
                    membercode: _this.vars.selectedMember.membercode,
                    memberno: _this.vars.selectedMember.memberno,
                    membername: _this.vars.selectedMember.membername,
                    memberstatus: _this.vars.selectedMember.memberstatus,
                    compcode: _this.vars.selectedMember.compcode,
                    contractno: _this.vars.selectedMember.contractno,
                    companyname: _this.vars.selectedMember.companyname,
                }
            }).done(res => {

            });
        },
        modalEvents() {
            let _this = Inquiry,
                modal = _this.modal;

            modal.on('show.bs.modal', async e => {
                _this.vars.selectedMember = e.relatedTarget.modalProps.data;

            });

            modal.on('shown.bs.modal', e => {

                modal.find("#lblMemberNo").html(_this.vars.selectedMember.memberno);
                modal.find("#lblMemberName").html(_this.vars.selectedMember.membername);
                modal.find("#lblContractNo").html(_this.vars.selectedMember.contractno);
                modal.find("#lblCompanyName").html(_this.vars.selectedMember.companyname);
                //modal.find("#lblPeriodCovered").html(convertDateMMDDYYYY(_this.vars.selectedMember.effectivity) + " - " + convertDateMMDDYYYY(_this.vars.selectedMember.expiry));
                modal.find("#lblMemberStatus").html(_this.vars.selectedMember.statusname);

                _this.modalInputs();

            });

            modal.on('hide.bs.modal', e => {
                _this.vars.selectedMember = null;
            });

        },
        init() {
            Inquiry.modalEvents();
        }
    }

    return {
        init() {
            Ledger.init();
            Inquiry.init();
        },
    };
}();

$(document).ready(function () {
    MemberEligibility.init();
});