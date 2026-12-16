let ListOfAccounts = function () {

    let Ledger = {
        declarations: {
            dtListOfAccounts: null,
            isdDtListOfAccountsAlreadyLoaded: false,
            querySource: function (objCustom) {
                let _this = Ledger;
                let objVars = _this.declarations;
                let QueryContainer = Ledger.modal;
                let objDefault = {
                    searchkey: QueryContainer.find('#txtSearchKey').val()
                };

                if (typeof objCustom === 'object') {
                    for (let i in objCustom) {
                        objDefault[i] = objCustom[i];
                    }
                }

                return objDefault;
            }
        },
        modal: $('#listOfAccountsModal'),
        modalEvents: function () {
            let _this = this;
            let objVars = _this.declarations;
            let listOfAccountsModal = _this.modal;

            listOfAccountsModal.on('show.bs.modal', function (event) {
                if (event.relatedTarget === undefined) {
                    listOfAccountsModal.find('#btnCancel').hide();
                } else {
                    listOfAccountsModal.find('#btnCancel').show();
                }
            });

            listOfAccountsModal.on('shown.bs.modal', function (event) {
                if (!objVars.isdDtListOfAccountsAlreadyLoaded) {
                    objVars.dtListOfAccounts = listOfAccountsModal.find('#dtListOfAccounts').KTDatatable({
                        data: {
                            type: 'remote',
                            source: {
                                read: {
                                    url: urlSetter.replace('Action', 'list-of-accounts').replace('Controller', 'dashboard').replace('Area', 'home'),
                                    params: objVars.querySource(),
                                    map: function (json) {
                                        unBlockUi(listOfAccountsModal.find('div.modal-body'));
                                        objVars.dtListOfAccounts.spinnerCallback(false);
                                        if (json.hasOwnProperty('error') || json.hasOwnProperty('message') || json.hasOwnProperty('Message')) {
                                            ApiErrorException(json);
                                        } else {
                                            if (json.data.length === 0 && _ud.agentno !== 0) {
                                                toastrError('No affiliated companies found. If you encounter this message please contact the administrators.');
                                            }
                                            return json.data;
                                        }
                                    }
                                }
                            },
                            pageSize: 10,
                            serverPaging: false,
                            serverFiltering: true,
                            serverSorting: false
                        },
                        rows: {
                            autoHide: false,
                            afterTemplate: function (row, data, index) {
                                $(row).find('a').prop('rowData', data);
                                $(row).prop('rowData', data);
                                $(row).find('.dropdown-menu').prop('rowData', data);
                                let dp = $(row).find('[data-field="options"]');
                                dt_rowtabindex({
                                    row: row,
                                    dropdowncells: [dp]
                                });

                                $(row).find('span').addClass('pt-2 pb-2');

                                $(row).find('.select-account').on('click', function () {
                                    let rowData = $(this).prop('rowData');

                                    _this.setGlobalAccount(rowData, _this.modal).always(function (response) {
                                        if (response.hasOwnProperty('data')) {
                                            _this.modal.modal('hide');
                                            $('meta[name=userinfo]').attr("data-showlistofaccounts", 0);
                                            location.reload();
                                        }
                                    });
                                });
                            }
                        },
                        layout: dt_layout_f(500),
                        toolbar: dtOptions.toolbar,
                        sortable: false,
                        pagination: false,
                        columns: [
                            {
                                field: 'select',
                                width: 50,
                                title: '',
                                autoHide: false,
                                textAlign: 'center',
                                template: function (row) {
                                    return `
                                             <div class="btn btn-sm btn-clean btn-icon btn-icon-md" data-toggle="tooltip" data-placement="top" title="Select Account">
                                                    <a href="#" class="btn btn-sm btn-clean btn-icon btn-icon-md select-account">
                                                        <i class="la la-check"></i>
                                                    </a>
                                                </div>
                                            `;
                                }
                            },
                            {
                                field: 'contractno',
                                title: 'Policy No.',
                            },
                            {
                                field: 'companyname',
                                title: 'Account Name',
                                width: 200
                            }]
                    });

                    objVars.isdDtListOfAccountsAlreadyLoaded = true;


                } else {
                    let objParams = objVars.querySource();
                    objParams.searchFilter = true;

                    objVars.dtListOfAccounts.setDataSourceQuery(objParams);
                    objVars.dtListOfAccounts.reload();
                }
            }).on('hide.bs.modal', function (e) {

            }).on('hidden.bs.modal', function (e) {
                if (objVars.isdDtListOfAccountsAlreadyLoaded) {
                    $(objVars.dtListOfAccounts.table).find('tbody').empty();
                }
            });
        },
        dtEvents: function () {
            let _this = this;
            let objVars = _this.declarations;
            let listOfAccountsModal = _this.modal;

            listOfAccountsModal.find('#dtListOfAccounts').on('kt-datatable--on-layout-updated', function () {
                objVars.dtListOfAccounts.spinnerCallback(false);
            }).on('kt-datatable--on-ajax-fail', function (event, jqXHR) {
                toastrError(S_KEEN_DATATABLE_ERROR(jqXHR));
                unBlockUi(listOfAccountsModal.find('div.modal-body'));
                objVars.dtListOfAccounts.spinnerCallback(false);
            });
        },
        queryFilter() {
            let _this = this;
            let queryContainer = Ledger.modal;

            queryContainer.find('input[type="text"]:not(.quick-search)').on('keydown', function (e) {
                if (e.which === 13) {
                    e.preventDefault();
                    FilterDataTable();
                }
            });

            function FilterDataTable() {
                _this.reloadDatatable(_this.declarations.querySource());
            }
        },
        reloadDatatable: function (querySource) {
            let _this = this;
            let modal = _this.modal;
            let dtContainer = function () {
                return modal.find('#dtListOfAccounts');
            };

            _this.declarations.dtListOfAccounts.spinnerCallback(true);
            _this.declarations.dtListOfAccounts.setDataSourceQuery({
                ..._this.declarations.querySource(),
                searchFilter: true
            });

            _this.declarations.dtListOfAccounts.reload();
        },
        hotkeys: function () {
            let _this = this;

            setLedgerHotKeys({
                modalID: 'listOfAccountsModal',
                ledgerID: 'dtListOfAccounts',
                onEnter: function (dt, elFocused) {
                    let elRow = dt.find('table > tbody > tr:first');

                    if (elFocused.is('#dtListOfAccounts tr')) {
                        elFocused.find('td:first-child a:first').trigger('click');
                    }
                },
                onCtrlG: function (dt, elFocused) {
                    dt.find('tbody tr:first').focus();
                },
                fulldirect: true
            });
        },
        setGlobalAccount: function (objData, elBlockUi) {
            blockUi(elBlockUi);

            let request = $.getJSON(
                urlSetter.replace('Action', 'set-global-account').replace('Controller', 'dashboard').replace('Area', 'home'), { compcode: objData.compcode  }, function (response) {
                    if (response.hasOwnProperty('data')) {
                        // 
                    } else {
                        ApiErrorException(response, elBlockUi);
                    }
                }).always(function () {
                    unBlockUi(elBlockUi);
                }).fail(function (xhr, textStatus, errorThrown) {
                    ApiErrorException({ error: textStatus }, elBlockUi);
                });

            return request;
        },
        init: function () {
            this.modalEvents();
            this.dtEvents();
            this.queryFilter();
            this.hotkeys();
        }
    };

    return {
        init: function () {
            Ledger.init();
        }
    }

}();

$(document).ready(function () {
    ListOfAccounts.init();
});