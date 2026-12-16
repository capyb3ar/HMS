
//UACC Variables and Configs
const MSG_ACCESS_NOT_ALLOWED = "Your user accessibility does not allow you to access this feature. Please consult MIS/IT for assistance.";
const MODAL_REPLACEMENT = function () {
    return `<div class="modal-dialog modal-sm modal-dialog-centered" role="document">
                                <div class="modal-content">
                                    <div class="modal-body modal-body-fit">
                                        <div class="k-portlet k-profile mb-0">
                                            <div class="k-profile__content" style="text-align:center">
                                                <i class="la la-warning la-4x"></i>
                                                <h5>
                                                    Your user accessibility does not allow you to access this feature.<br /> Please consult MIS/IT for assistance.
                                                </h5>
                                            </div>

                                            <a href="#" class="btn btn-secondary" data-dismiss="modal">OK</a>
                                        </div>
                                    </div>
                                </div>
                            </div>`;
}
const MSG_ENV = "The feature you are trying to access is currently on development phase, you may expect availability of this feature over the coming months.<br/><br/>Thank you.";

//let UACC_BASE = null;
let CHECK_UACC = null;

//setUserAccessFn();

function CheckUserAccess({ userno = 0, modulecode, restrictioncode }) {

    return new Promise(async function (resolve) {
        if (userno == 0) {
            userno = global_state.userno;
        }
        if (parseInt(userno) == parseInt(global_state.userno)) {
            let response = await CHECK_UACC({
                "modulecode": modulecode,
                "restrictioncode": restrictioncode,
            });

            resolve(response);
        }
        else {
            $.post(
                urlSetter.replace('Action', 'get-user-access').replace('Controller', 'useraccess').replace('Area', 'framework'),
                {
                    userno: userno,
                    modulecode: modulecode,
                    restrictioncode: restrictioncode
                },
                function (response) {
                    if (response.hasOwnProperty("access")) {
                        resolve(response);
                    } else {
                        resolve("error");
                    }
                });
        }
    });
}

async function setUserAccessFn() {

    const _base = async function () {
        //let $obj = $("#hiddenUserAccessList");
        let temp = {}
        //let arrUAC = JSON.parse($obj.val());
        let uacObj = await listUserAccess();

        for (let uac of uacObj.data) {
            if (temp.hasOwnProperty(uac.modulecode)) {
                temp[uac.modulecode][uac.restrictioncode] = uac.accessfeature
            }
            else {
                temp[uac.modulecode] = {};
                temp[uac.modulecode][uac.restrictioncode] = uac.accessfeature
            }
        }

        let result = {
            uac: temp,
            moduleNotAllowed: uacObj.modulenotallowed,
            featureNotAllowed: uacObj.featuresnotallowed,
        };

        return Object.freeze(result);

    };

    const UACC_BASE = await _base();
    console.log(UACC_BASE);

    const getUserAccess = function (params) {

        let modulecode = params.modulecode,
            restrictioncode = params.restrictioncode;

        return new Promise(function (resolve) {
            let obj = {
                environment: false,
                access: false,
                message: MSG_ACCESS_NOT_ALLOWED,
            }

            if (checkEnvironment(modulecode, restrictioncode, UACC_BASE.dbenv)) {
                obj.environment = true;
                obj.access = false;
                obj.message = MSG_ENV;

                resolve(obj);
                return;
            }

            if (checkUAC(modulecode, restrictioncode, UACC_BASE.uac)) {
                obj.environment = false;
                obj.access = true;
                obj.message = "Access granted";

                resolve(obj);
                return;
            }
            else {
                resolve(obj);
                return;
            }

        });

    };

    function checkEnvironment(modulecode, restrictioncode, env) {

        if (env != 2) {
            return false;
        }
        else {
            if (UACC_BASE.modulesNotAllowed.includes(modulecode)) {
                return true;
            }
            else if (UACC_BASE.featuresNotAllowed.includes(modulecode + "-" + restrictioncode)) {
                return true;
            }
            else {
                return false
            }
        }
    }

    function checkUAC(modulecode, restrictioncode, uac) {

        if (uac.hasOwnProperty(modulecode)) {
            if (uac[modulecode].hasOwnProperty(restrictioncode)) {
                return uac[modulecode][restrictioncode];
            }
        }
        else {
            return false;
        }

    }

    function listUserAccess() {
        return new Promise(resolve => {
            $.post(
                urlSetter.replace('Action', 'get-all-uacc').replace('Controller', 'useraccess').replace('Area', 'framework'),
                {
                    userno: parseInt(global_state.userno)
                },
                function (response) {
                    if (response.hasOwnProperty("data")) {
                        resolve(response);
                    } else {
                        resolve(null);
                    }
                });

        })
    }

    CHECK_UACC = getUserAccess;

    $.fn.UserAccess = function (params) {
        let elements = this, _userAccess = true;

        let modulecode = params.modulecode,
            restrictioncode = params.restrictioncode;

        async function OnClickEvents(_message, _isenvironment) {
            elements.each(function () {
                if ($(this).is("a")) {
                    $(this).attr("href", "#");
                }


                $(this).removeAttr("data-target");

                if (_isenvironment) {
                    $(this).addClass('environmentDisabled');
                }

                $(this).off('click').on('click', e => {
                    toastrError(_message);
                    e.stopImmediatePropagation();
                    e.preventDefault();
                });
            });
        }

        async function ModalEvents(modal) {

            modal.html(MODAL_REPLACEMENT());

            modal
                .on("show.bs.modal", e => {
                    e.stopImmediatePropagation();
                })
                .on('shown.bs.modal', e => {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                })
                .on("hide.bs.modal", e => {
                    e.stopImmediatePropagation();

                })
                .on("hidden.bs.modal", e => {
                    e.stopImmediatePropagation();
                    e.preventDefault();
                });
        }

        async function initCheckAccess() {

            _userAccess = await CHECK_UACC({
                "modulecode": modulecode,
                "restrictioncode": restrictioncode,
            });

            if ($(elements).length > 0 && _userAccess.access == false) {

                let firstElement = $($(elements)[0]);

                if (firstElement.hasClass('modal')) {
                    ModalEvents(firstElement);
                } else {
                    OnClickEvents(_userAccess.message, _userAccess.environment);
                }
            }


        }

        return new Promise(async function (resolve) {
            await initCheckAccess();
            resolve(_userAccess.access);
        })
    }

}