let openmodals = []; // array to store modal id
let opendropdowns = []; // array to store dropdown id

let MasterPage = function () {

    let Tabs = {
        tabContainer: $('#headerTabButtons'),
        tabEvents: function () {
            let _this = this;

            _this.tabContainer.find('#drpReferences').on('click', async function (e) {
                //const uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'REFERENCES', restrictioncode: 'MOD00' });
                //if (uac.access === false) {
                //    toastrError(uac.message);
                //    e.stopPropagation();
                //}
            });

            _this.tabContainer.find('a')
                .on('click', async (e) => {
                    let uac = null;
                    switch ($(e.target).attr('data-target')) {
                        case '#tabRequestLoa':
                            //uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'UWMEMBER', restrictioncode: 'MOD01' });
                            //if (uac.access === false) {
                            //    toastrError(uac.message);
                            //} else {
                            //    $(e.target).tab('show');
                            //}
                            $(e.target).tab('show');

                            break;

                        case '#tabLoaInquiry':
                            //uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'PROCESSMEMBER', restrictioncode: 'MOD01' });
                            //if (uac.access === false) {
                            //    toastrError(uac.message);
                            //} else {
                            //    $(e.target).tab('show');
                            //}
                            $(e.target).tab('show');
                            break;
                        case '#tabBillsReceived':
                            //uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'PROCESSMEMBER', restrictioncode: 'MOD01' });
                            //if (uac.access === false) {
                            //    toastrError(uac.message);
                            //} else {
                            //    $(e.target).tab('show');
                            //}
                            $(e.target).tab('show');
                            break;
                        case '#tabSoa':
                            //uac = await CheckUserAccess({ userno: parseInt(global_state.userno), modulecode: 'PROCESSMEMBER', restrictioncode: 'MOD01' });
                            //if (uac.access === false) {
                            //    toastrError(uac.message);
                            //} else {
                            //    $(e.target).tab('show');
                            //}
                            $(e.target).tab('show');
                            break;

                    }
                });

            _this.tabContainer.find('a')
                .on('show.bs.tab', (e) => {
                    if ($(e.target)) {
                        if ($(e.target).hasClass('dropdown-item')) {
                            switch ($(e.target).attr('data-target')) {
                                case '#tabForUnderwriting':
                                case '#tabForProcessing':
                                case '#tabForApproval':
                                case '#tabAchivedList':
                                    _this.tabContainer.find('#drpUnderwriting').text($(e.target).text());
                                    break;

                            }
                        } else {
                            _this.tabContainer.find('#drpUnderwriting').text('Underwriting');
                            _this.tabContainer.find('#drpReferences').text('References');
                        }
                    }
                });
        },
        init: function () {
            this.tabEvents();
        }
    };

    let EscapeCloseModal = {
        init: function myfunction() {
            $('.modal').modal({ show: false, keyboard: false }); // disable keyboard because it conflicts below

            $('.modal').on('show.bs.modal', function (event) {
                //add modal id to array
                openmodals.push(event.target.id);
            });

            $('.modal').on('hide.bs.modal', function (event) {
                //remove modal id on array
                openmodals = openmodals.filter(m => m !== event.target.id);
            });

            $(".dropdown-menu").parent().on('show.bs.dropdown', function (event) {
                opendropdowns.push(event.target.id);
            });

            document.onkeydown = function (evt) {
                evt = evt || window.event;
                var isEscape = false;
                if ("key" in evt) {
                    isEscape = (evt.key === "Escape" || evt.key === "Esc");
                } else {
                    isEscape = (evt.keyCode === 27);
                }
                if (isEscape) {

                    if (openmodals.length > 0) {

                        var id = openmodals[openmodals.length - 1];
                        if (opendropdowns.length > 0) {
                            $(document).click();
                            opendropdowns.pop();
                        } else {
                            if ($('#' + id).is(':visible')) { // if modal is not closed by click or close button
                                if (!$('#' + id).hasClass('formModal')) {
                                    $('#' + id).modal('toggle');
                                } else {

                                }
                            }
                        }
                    }
                    if (opendropdowns.length > 0) {
                        $(document).click();
                        opendropdowns.pop();
                    }
                }
            };
        }
    }

    function DropdownMultilevel() {
        //TEMP Dropdown Multilevel
        $('body').on('click', '.dropdown-menu .dropdown-toggle', function (e) {

            let toggler = $(this);

            if (!$(this).next().hasClass('show')) {
                $(this).parents('.dropdown-menu').first().find('.show').removeClass("show");
            }

            var $subMenu = $(this).next(".dropdown-menu");

            //
            $($subMenu).on('show.subdropdown', (e, submenu) => {
                e.stopImmediatePropagation();
                //console.log("SHOW");
                let width = $(submenu).css('width');

                if ($(submenu).hasClass('dropdown-menu-right')) {
                    width = "-" + width;
                    $(submenu).css('left', width);
                }
            });

            $($subMenu).on('hide.subdropdown', (e, submenu) => {
                e.stopImmediatePropagation();
                //console.log("HIDDEN");
            });

            $($subMenu).on('shown.subdropdown', (e, submenu) => {
                e.stopImmediatePropagation();
                toggler.addClass('show');
            });

            $($subMenu).on('hidden.subdropdown', (e, submenu) => {
                e.stopImmediatePropagation();
                toggler.removeClass('show');
                //console.log("HIDDEN");
            });


            if ($subMenu.hasClass('show')) {
                $($subMenu).trigger('hide.subdropdown', $subMenu);
            } else {
                $($subMenu).trigger('show.subdropdown', $subMenu);
            }

            $subMenu.toggleClass('show');

            if ($subMenu.hasClass('show')) {
                $($subMenu).trigger('shown.subdropdown', $subMenu);
            } else {
                $($subMenu).trigger('hidden.subdropdown', $subMenu);
            }


            $(this).parents('.dropdown.show').on('hidden.bs.dropdown', function (e) {
                $('.dropdown-submenu .show').removeClass("show");
            });
            return false;
        });

        let dropdownMenu;

        $('body')
            .on('show.bs.dropdown', '.dropdown-multilevel', function (e) {
                e.stopImmediatePropagation();
                dropdownMenu = $(e.target).find('.dropdown-menu:first');

                $('body').append(dropdownMenu.detach());
                dropdownMenu.css('display', 'block');

                // if dropdown is inside modal
                if (dropdownMenu.closest('.modal.show').length > 0) {
                    // increase dropdown z-index
                    dropdownMenu.css('z-index', '5000');
                }

            })
            .on('hide.bs.dropdown', '.dropdown-multilevel', function (e) {
                if (dropdownMenu != null) {
                    $(e.target).append(dropdownMenu.detach());
                    dropdownMenu.hide();

                    //Close Submenu inside dropdown
                    dropdownMenu.find('.show').removeClass('show');
                }
            });
    }

    let ListOfAccountsModal = {
        modal: $('#listOfHospitalsModal'),
        checkAccounts: async function () {
            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    urlSetter.replace('Action', 'list-of-hospitals').replace('Controller', 'dashboard').replace('Area', 'home'),
                    {
                        searchkey: "",
                    },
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

            //urlSetter.replace('Action', 'set-global-account').replace('Controller', 'dashboard').replace('Area', 'home'),
            //{
            //    providercode: _providerCode,
            //    __RequestVerificationToken: $('.layout-container').find('input[name="__RequestVerificationToken"]').val()
            //},
            //    function (res) {
            //        if (res.hasOwnProperty('data')) {
            //            resolve(res.data);
            //        } else {
            //            ApiErrorException(res);
            //            reject(res);
            //        }
            //    }
        },
        init: async function () {
            let _this = this;
            let iShowListOfAccounts = parseInt($('meta[name=userinfo]').attr("data-showlistofaccounts"));

            let hospitals = await _this.checkAccounts();
            if (hospitals) {
                if (_ud.usertype == 1) {
                    if (iShowListOfAccounts === 1) {
                        _this.modal.modal('show');
                    }
                } else {

                    if (parseInt(_ud.providercode) != 0) {
                        let setGlobalAccount = await _this.setGlobalAccount(_ud.providercode);
                        if (setGlobalAccount) {
                            $('meta[name=userinfo]').attr("data-showlistofaccounts", 0);
                        }
                    }
                }
            } else {
                let setGlobalAccount = await _this.setGlobalAccount(_ud.providercode);
                if (setGlobalAccount) {
                    $('meta[name=userinfo]').attr("data-showlistofaccounts", 0);
                }
            }
        }
    }

    //function DisplayDashboardBannerImage() {
    //    if (parseInt($("#labelIsDashboardAlreadyReloaded").html()) == 0) {
    //        $("#containerWelcome").addClass("d-none");
    //        $("#containerTable").removeClass("d-none");
    //    } else {
    //        $("#containerTable").removeClass("d-none");
    //    }
    //}

    return {
        init: function () {
            Tabs.init();
            EscapeCloseModal.init();
            ListOfAccountsModal.init();
            DropdownMultilevel();
            //DisplayDashboardBannerImage();
        }
    }

}();



$(document).ready(function () {
    MasterPage.init();
});