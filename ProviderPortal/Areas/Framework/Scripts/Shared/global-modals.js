let GlobalModals = (e => {

    let ViewCompanyProfile = {
        modal: $('#modalViewCompanyProfile'),
        declarations: {
            compcode() {
                if ($('#txtHCompCode').val() == "") {
                    return parseInt(_ud.compcode);
                } else {
                    return parseInt($('#txtHCompCode').val());
                }
            }
        },
        modalEvents() {
            const _this = this;
            const modal = this.modal;

            modal.on('show.bs.modal', e => {
                _this.modalInputs();
            });
        },
        modalInputs() {
            const _this = this;
            const modal = this.modal;
            const objVar = this.declarations;

            let compCode = objVar.compcode();

            $.getJSON(
                urlSetter.replace('Action', 'set-global-account').replace('Controller', 'dashboard').replace('Area', 'home'), { compcode: compCode }, function (response) {
                    if (response.hasOwnProperty('data')) {

                        modal.find('#lblContractNumber').val(response.data.contractno);
                        modal.find('#lblCompanyName').val(response.data.companyname.toUpperCase());
                        modal.find('#lblStreetAddress').val(response.data.streetaddress.toUpperCase());
                        modal.find('#lblCityName').val(response.data.cityname.toUpperCase());
                        modal.find('#lblProvinceName').val(response.data.provincename.toUpperCase());
                        modal.find('#lblOfficeNumber').val(response.data.telephone);
                        modal.find('#lblFaxNumber').val(response.data.fax);
                        modal.find('#lblWebsiteUrl').val(response.data.website.toUpperCase());
                        modal.find('#lblSECNumber').val(response.data.secno);
                        modal.find('#lblTIN').val(response.data.tinno);
                        modal.find('#lblDTINumber').val(response.data.dtino);

                        modal.find('#lblBillingSchedule').val(billingSchedule());
                        modal.find('#lblMotherCompany').val(response.data.parentcompanyname.toUpperCase());
                        modal.find('#lblContractType').val(response.data.producttye.toUpperCase());
                        modal.find('#lblNextLastBilling').val(convertDateMMDDYYYY(response.data.lastbilled) + ' | ' + convertDateMMDDYYYY(response.data.nextbilling));
                        modal.find('#lblPeriodCovered').val(convertDateMMDDYYYY(response.data.coveredfrom) + ' | ' + convertDateMMDDYYYY(response.data.coveredto));
                        modal.find('#lblCurrentPolicyPeriod').val(convertDateMMDDYYYY(response.data.effectivity) + ' | ' + convertDateMMDDYYYY(response.data.expiry));
                        modal.find('#lblAnniversaryDate').val(convertDateMMDDYYYY(response.data.dateenrolled));

                        function billingSchedule() {

                            switch (response.data.billingschedule) {

                                case 1:
                                    return 'MONTHLY';
                                    break;
                                case 2:
                                    return 'QUARTERLY';
                                    break;
                                case 3:
                                    return 'SEMI-ANNUAL';
                                    break;
                                case 4:
                                    return 'ANNUAL';
                                    break;
                                default:
                                    return '';
                                    break;

                            }

                        }

                    } else {
                        // Do nothing.
                    }
                }).always(function () {
                }).fail(function (xhr, textStatus, errorThrown) {
                    ApiErrorException({ error: textStatus });
                });

        },
        hotkeys() {

        },
        init() {
            this.modalEvents();
        }
    };

    return {
        init: function () {
            //ViewCompanyProfile.init();
            
        }
    }
})();


$(document).ready(() => {
    GlobalModals.init();
});


