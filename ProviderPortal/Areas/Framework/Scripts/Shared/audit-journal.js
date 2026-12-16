let AuditJournal = function () {
    let AuditJournalModal = {
        modal: $('#auditJournalModal'),
        queryContainer: $('#searchJournal'),
        declarations: {
            modalProps: null,
            url: "",
            journalType: null,
            journalFields: null,
        },
        modalEvents() {
            let _this = this;
            let objVar = _this.declarations;
            let modal = this.modal;
            let elJournalTitle = modal.find('#txtJournalTitle'),
                journalTitle = "",
                data = "",
                ajaxParam = "";

            modal.on('show.bs.modal', e => {
                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #auditJournalModal');
                    return;
                }

                try {
                    objVar.modalProps = e.relatedTarget.modalProps;
                }
                catch (err) {
                    debugError(err);
                }
            });

            modal.on('shown.bs.modal', function (e) {
                let action = objVar.modalProps.action;
                let filter = objVar.modalProps.filter;
                objVar.url = urlSetter.replace('Action', action).replace('Controller', 'journal').replace('Area', 'framework');

                if (filter) {
                    modal.find('#searchJournal').show();
                } else {
                    modal.find('#searchJournal').hide();
                }

                switch (action) {
                    case "settings":
                        objVar.journalFields = {
                            detno: 'detno',
                            description: 'description',
                            datecreated: 'dateencoded'
                        }
                        break;
                    case "medexamjournal":
                        objVar.journalFields = {
                            detno: 'detno',
                            description: 'description',
                            datecreated: 'dateencoded'
                        }
                        break;
                    case "approversjournal":
                        objVar.journalFields = {
                            detno: 'detno',
                            description: 'description',
                            datecreated: 'dateencoded'
                        }
                        break;
                    default:
                        objVar.journalFields = {
                            detno: 'detno',
                            description: 'description',
                            datecreated: 'datecreated'
                        }
                        break;
                }

                if (typeof objVar.modalProps.getData == "function") {
                    data = objVar.modalProps.getData(e);
                }

                if (typeof objVar.modalProps.customJournalTitle == "function") {
                    journalTitle = objVar.modalProps.customJournalTitle(data);
                }

                if (typeof objVar.modalProps.ajaxParam == "function") {
                    ajaxParam = objVar.modalProps.ajaxParam(data);
                }

                elJournalTitle.text(journalTitle);

                _this.getJournalData(objVar.url, ajaxParam)
                    .then(_this.generateJournalList)
            });

            modal.on('show.bs.modal', e => {
                _this.reset();
            });
        },
        modalInputs() {
            let _this = this;
            let modal = _this.modal;
            let objVar = _this.declarations;
            let queryContainer = this.queryContainer;

            let datePickers = function () {
                queryContainer.find('#dateCreatedFrom, #dateCreatedTo')
                    .inputmask({
                        alias: "datetime",
                        inputFormat: 'mm/dd/yyyy',
                        clearIncomplete: 1
                    });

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

                let options = function () {
                    return {
                        todayBtn: "linked",
                        clearBtn: true,
                        orientation: "bottom left",
                        todayHighlight: true,
                        autoclose: true,
                        templates: arrows,
                        endDate: moment().format('MM/DD/YYYY')
                    };
                };

                queryContainer.find('#dateCreatedFrom').val(moment().subtract(1, 'days').format('MM/DD/YYYY'));
                queryContainer.find('#dateCreatedTo').val(moment().format('MM/DD/YYYY'));

                queryContainer.find('#dateCreatedFrom')
                    .datepicker(options())
                    .on('show hide', function (event) {
                        event.stopPropagation();
                    })
                    .on('changeDate', function (e) {
                        queryContainer.find('#dateCreatedTo').datepicker('setStartDate', e.date);
                        queryContainer.find('#dateCreatedTo').trigger('focus');
                        Filter();
                    });

                queryContainer.find('#dateCreatedTo')
                    .datepicker(options())
                    .on('show hide', function (event) {
                        event.stopPropagation();
                    })
                    .on('changeDate', function () {
                        Filter();
                    });
            }();

            let typeahead_createdby = function () {
                initiateTypeAhead(
                    {
                        container: modal.find('#_QuickSearchCreatedBy'),
                        textfield: modal.find('#txtCreatedByName'),
                        clearbutton: modal.find('#btnResetSearchCreatedBy'),
                        bloodhound: bHound.systemusers,
                        disableonselect: true,
                        minlength: 3,
                        enablepopover: false,
                        onselect: async function (e, data, clearbutton, textfield, clearEvent) {
                            modal.find('#txtCreatedBy').val(data.userno);
                            modal.find('#txtCreatedByName').val(data.username);
                            modal.find('#btnResetSearchCreatedBy').focus();
                            Filter();
                        },
                        onclear: function () {
                            modal.find('#txtCreatedBy').val(0);
                            modal.find('#txtCreatedByName').val('');
                            Filter();
                        },
                        name: 'systemusers',
                        displaykey: 'username',
                        itemtemplate: function (data) {
                           return `<div data-key="${data.userno}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">
                            <h6 class="mb-0 mr-4 py-2">${data.username}</h6>
                            <small class="pt-1 text-muted" style="width: 80%;">${data.designation}</small>
                        </div>`;},
                        //itemtemplate: 'systemusers'
                    });
            };

            function Filter() {
                if (objVar.modalProps.filter) {
                    let param = {
                        userno: objVar.modalProps.ajaxParam(objVar.modalProps.getData()).userno,
                        createdfrom: modal.find('#dateCreatedFrom').val() || "",
                        createdto: modal.find('#dateCreatedTo').val() || "",
                        createdby: modal.find('#txtCreatedBy').val() || ""
                    }
                    _this.getJournalData(objVar.url, param)
                        .then(_this.generateJournalList)
                }
            }
        },
        getJournalData: async function (apiURL, param) {
            return new Promise((resolve, reject) => {
                $.getJSON(
                    apiURL, param,
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res);
                        } else {
                            ApiErrorException(res);
                            reject();
                        }
                    }
                )
            });
        },
        generateJournalList: async function (res) {
            let _this = AuditJournalModal;
            let modal = _this.modal;
            let objVar = _this.declarations;
            let journalList = modal.find('#journalList');
            let journalFields = objVar.journalFields;

            //journalList.parent().animate({ scrollTop: 0 }, 'fast');
            blockUi(journalList.parent(), 'Loading...');
            if (res.hasOwnProperty('data')) {
                if (res.data == null) {
                    journalList.empty()
                        .append(`
                                <div class="text-center">No records found</div>
                            `);
                } else {
                    journalList.empty();
                    if (res.data.length == undefined) {
                        journalList.append(`
                                <div class="kt-list__item mb-2">
                                    <input type="hidden" value="${res.data[journalFields.detno]}" id="hfDetNo">
                                    <span class="kt-list__badge kt-list__badge--success"></span>
                                    <span class="kt-list__text text-wrap" style="min-width: 200px !important;">${res.data[journalFields.description]}</span>
                                    <span class="kt-list__time pull-right text-right" style="min-width: 200px !important;">
                                        ${convertTimeMMDDYYYYhhmmAA(res.data[journalFields.datecreated])}
                                    </span>
                                </div>
                            `);
                    } else {
                        for (let i = 0; i < res.data.length; i++) {
                            if (res.hasOwnProperty('create')) {

                            } else {
                                if (journalFields.updatedbyname) {
                                    journalList.append(`
                                            <div class="kt-list__item mb-2">
                                                <input type="hidden" value="${res.data[i][journalFields.detno]}" id="hfDetNo">
                                                <span class="kt-list__badge kt-list__badge--success"></span>
                                                <span class="kt-list__text">${res.data[i][journalFields.updatedbyname]} : ${res.data[i][journalFields.description]}</span>
                                                <span class="kt-list__time" style="min-width: 200px !important;">
                                                    ${convertTimeMMDDYYYYhhmmA(res.data[i][journalFields.datecreated])}
                                                </span>
                                            </div>
                                        `);
                                } else {
                                    journalList.append(`
                                            <div class="kt-list__item mb-2">
                                                <input type="hidden" value="${res.data[i][journalFields.detno]}" id="hfDetNo">
                                                <span class="kt-list__badge kt-list__badge--success"></span>
                                                <span class="kt-list__text text-wrap" style="min-width: 200px !important;">${res.data[i][journalFields.description]}</span>
                                                <span class="kt-list__time pull-right text-right" style="min-width: 200px !important;">
                                                    ${convertTimeMMDDYYYYhhmmAA(res.data[i][journalFields.datecreated])}
                                                </span>
                                            </div>
                                        `);
                                }
                            }
                        }
                    }
                }
                unBlockUi(journalList.parent());
            }
        },
        reset: function () {
            let _this = AuditJournalModal;
            let queryContainer = _this.queryContainer;

            queryContainer.find('#dateCreatedFrom').val(moment().subtract(1, 'days').format('MM/DD/YYYY'));
            queryContainer.find('#dateCreatedTo').val(moment().format('MM/DD/YYYY'));

            queryContainer.find('#txtCreatedByName').val("");

            queryContainer.find('input.tt-input[type=text]').parent('span.twitter-typeahead').next('button').trigger('click');
        },
        init() {
            AuditJournalModal.modalEvents();
            AuditJournalModal.modalInputs();
        }
    }

    return {
        init() {
            AuditJournalModal.init();
        }
    }
}();

$(document).ready(function () {
    AuditJournal.init();
});
