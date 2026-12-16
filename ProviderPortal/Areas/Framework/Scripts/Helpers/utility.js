

window.isMobile = function () {
    var check = false;
    (function (a) { if (/(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(a) || /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(a.substr(0, 4))) check = true; })(navigator.userAgent || navigator.vendor || window.opera);
    return check;
};

const genTables = function (tableName) {
    return new Promise((resolve, reject) => {
        $.getJSON(
            urlSetter.replace('Action', 'gentables').replace('Controller', 'common').replace('Area', 'framework'),
            { tablename: tableName },
            res => {
                if (res.hasOwnProperty('data')) {
                    resolve(res.data)

                } else {
                    ApiErrorException(res)
                    throw new Error("No data was found in table " + tableName);
                    reject(res);
                }
            }
        );
    })
}

const utilDropdowns = {
    vattype: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        $.getJSON(
            urlSetter.replace('Action', 'gentables').replace('Controller', 'common').replace('Area', 'framework'),
            { tablename: "VAT TYPE" },
            function (res) {
                if (res.hasOwnProperty('data')) {
                    $(dropdown).empty();
                    if (res.data.length !== 0) {
                        $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                        for (var i = 0; i < res.data.length; i++) {
                            $(dropdown).append($('<option>', { value: res.data[i].recordno, text: res.data[i].description }));
                        }
                        $(dropdown).selectpicker('refresh');
                    }
                } else {
                    ApiErrorException(res);
                }
            });

    },
    agentlevel: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        $.getJSON(
            urlSetter.replace('Action', 'gentables').replace('Controller', 'common').replace('Area', 'framework'),
            { tablename: "AGENT LEVEL" },
            function (res) {
                if (res.hasOwnProperty('data')) {
                    $(dropdown).empty();
                    if (res.data.length !== 0) {
                        $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                        for (var i = 0; i < res.data.length; i++) {
                            $(dropdown).append($('<option>', { value: res.data[i].recordno, text: res.data[i].description }));
                        }
                        $(dropdown).selectpicker('refresh');
                    }
                } else {
                    ApiErrorException(res);
                }
            });

    },
    agentclass: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        let storageKey = "search/region";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'gentables').replace('Controller', 'common').replace('Area', 'framework'),
                { tablename: "AGENT CLASS" },
                function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        } else {
            drawDropdown(JSON.parse(storageItem));
        }



        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {
                    $(dropdown).append($('<option>', { value: res.data[i].recordno, text: res.data[i].description }));
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
    locationRegions: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        let storageKey = "search/region";
        let storageItem = getStorageItem(storageKey);
        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'region').replace('Controller', 'search').replace('Area', 'framework'),
                function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });

        } else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {
                    $(dropdown).append($('<option>', { value: res.data[i].locationcode, text: res.data[i].locationname }));
                }
            }
        }

    },
    companyType: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        let storageKey = "common/companytype";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'masgentables').replace('Controller', 'common').replace('Area', 'framework'),
                { tablename: "COMPANY TYPE" },
                function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        } else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {
                    $(dropdown).append($('<option>', { value: res.data[i].recordno, text: res.data[i].description }));
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
    franchiseStatus: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        let storageKey = "common/status/franchising";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'status').replace('Controller', 'common').replace('Area', 'framework'),
                { statusfor: "FRANCHISING" })
                .then(function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        }
        else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {
                    $(dropdown).append($('<option>', { value: res.data[i].statusno, text: res.data[i].statusname }));
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
    roomCategory: function (dropdown, params) {

        let defaultText = params.defaultText || "Nothing selected",
            defaultValue = params.defaultValue || "0"

        let storageKey = "common/roomcategory";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'room-category').replace('Controller', 'common').replace('Area', 'framework'))
                .then(function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        }
        else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {

                    if (params.validateItemList) {
                        //returns boolean
                        if (params.validateItemList(res.data[i])) {
                            appendItem();
                        }
                        continue;
                    } else {
                        appendItem();
                    }

                    function appendItem() {
                        $(dropdown).append($('<option>', { value: res.data[i].detno, text: res.data[i].description }));
                    }
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
    productType: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        let storageKey = "common/productype";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'product-type').replace('Controller', 'common').replace('Area', 'framework'))
                .then(function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        }
        else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {
                    if (res.data[i].productcode == 13) {
                        continue;
                    }
                    $(dropdown).append($('<option>', { value: res.data[i].productcode, text: res.data[i].productline }));
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
    memberType: function (dropdown, params) {

        let defaultText = params.defaultText || "Nothing selected",
            defaultValue = params.defaultValue || "",
            classOrder = params.classOrder || 0

        let storageKey = "common/membertype";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'membertype').replace('Controller', 'common').replace('Area', 'framework'),
                { classorder: classOrder })
                .then(function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        }
        else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {


                    if (params.validateItemList) {
                        //returns boolean
                        if (params.validateItemList(res.data[i])) {
                            appendItem();
                        }
                        continue;
                    } else {
                        appendItem();
                    }

                    function appendItem() {
                        $(dropdown).append($('<option>', { value: res.data[i].membertype, text: res.data[i].description }));
                    }
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
    extensionStatus: function (dropdown, defaultText = "Nothing selected", defaultValue = "") {

        let storageKey = "common/status/franchising";
        let storageItem = getStorageItem(storageKey);

        if (!storageItem) {
            $.getJSON(
                urlSetter.replace('Action', 'status').replace('Controller', 'common').replace('Area', 'framework'),
                { statusfor: "EXTENSION" })
                .then(function (res) {
                    if (res.hasOwnProperty('data')) {
                        drawDropdown(res);
                        setStorageItem(storageKey, JSON.stringify(res));
                    } else {
                        ApiErrorException(res);
                    }
                });
        }
        else {
            drawDropdown(JSON.parse(storageItem));
        }

        function drawDropdown(res) {
            $(dropdown).empty();
            if (res.data.length !== 0) {
                $(dropdown).html($('<option>', { value: defaultValue, text: defaultText }));
                for (var i = 0; i < res.data.length; i++) {
                    $(dropdown).append($('<option>', { value: res.data[i].statusno, text: res.data[i].statusname }));
                }
                $(dropdown).selectpicker('refresh');
            }
        }

    },
}

/* FUNCTION UTILITIES */
function deepClone(initalObj, finalObj) {
    let obj = finalObj || {};
    for (let i in initalObj) {
        let prop = initalObj[i];
        // Avoid infinite loop
        if (prop === obj) {
            continue;
        }

        if (typeof prop === 'object') {
            if (prop === null) {
                obj[i] = prop;
            } else {
                obj[i] = (prop.constructor === Array) ? [] : {};
                deepClone(prop, obj[i]);
            }
        } else {
            obj[i] = prop;
        }
    }
    return obj;
}

function objToUrlParam(obj) {
    var s = Object.keys(obj).map(function (key) {
        return key + '=' + obj[key];
    }).join('&');

    return s;
}

function checkForModalProps(modal, e, propsToCheck = []) {
    if (!$(modal).prop('modalProps')) {
        e.preventDefault();
        debugError( '#' + modal.attr('id') + ' did not receive property "modalProps"');
        return;
    }

    if (propsToCheck.length > 0) {
        for (let prop of propsToCheck) {
            if (!$(modal).prop('modalProps').hasOwnProperty(prop)) {
                e.preventDefault();;
                debugError('#' + modal.attr('id') + ' has a missing property "' + prop + '" in "modalProps"');
                break;
            }
        }
    }

    return;
}

/* UI UTILITIES */
function windowHeight(percentage) {
    let windowH = window.innerHeight;

    if (percentage > 1) {
        debugError("Must input a decimal number.")
        return;
    }

    return Math.floor(windowH * parseFloat(percentage));
}


let _timeOut = "0";

let toastrOptions = {
    "closeButton": false,
    "debug": false,
    "newestOnTop": false,
    "progressBar": false,
    "positionClass": "toast-top-center",
    "preventDuplicates": true,
    "onclick": null,
    "showDuration": "300",
    "hideDuration": "800",
    "timeOut": "3000",
    "extendedTimeOut": "1000",
    "showEasing": "swing",
    "hideEasing": "linear",
    "showMethod": "fadeIn",
    "hideMethod": "fadeOut"
}

function toastrNotifyUpdate({ clickCallback = null, title = "New Data Available", message = "Refresh your ledger to see the updated data." }) {

    toastr.options = {
        "closeButton": true,
        "debug": false,
        "newestOnTop": true,
        "progressBar": false,
        "positionClass": "toast-bottom-right toast-custom-notify",
        "preventDuplicates": true,
        "onclick": null,
        "showDuration": "0",
        "hideDuration": "0",
        "closeOnHover": false,
        "timeOut": _timeOut,
        "extendedTimeOut": "0",
        "showEasing": "swing",
        "hideEasing": "linear",
        "showMethod": "fadeIn",
        "hideMethod": "fadeOut"
    }

    let $newToast = toastr.info(`<h5><b>${title}</b></h5>${message}<br><br><button type="button" class="w-100 btn btn-light btn-sm" id="btnToastrNotify">Refresh Ledger</button>`);

    $('#btnToastrNotify').on('click', function () {

        if (clickCallback && typeof clickCallback == 'function') {
            clickCallback();
            $newToast.click();
        }
    });


}


function toastrError(msg) {
    toastr.options = toastrOptions;
    toastr.error(msg)
}

function toastrSuccess(msg) {
    toastr.options = toastrOptions;
    toastr.success(msg)
}

function toastrInfo(msg) {
    toastr.options = toastrOptions;
    toastr.info(msg)
}

function toastrWarning(msg) {
    toastr.options = toastrOptions;
    toastr.warning(msg)
}

function debugError(msg) {
    if (IS_DEBUG) {
        toastrError("Debug Message: " + msg);
    }
    console.error(msg)
};

function SwalYesNo(objOptions, confirmFunction, denyFunction) {

    /*
        @param object objOptions
        @param function confirmFunction()
        @param function denyFunction()

        objOptions = {
            title: "Confirmation",      // String:
            type: "question",           // String: info, error, warning, question
            text: "question",           // String:
        }

    */


    //if (!objOptions.title) objOptions.title = "Confirmation";
    //if (!objOptions.title) objOptions.type = "question";

    //if (!objOptions.text) {
    //    return new Error('No text was given to SwalYesNo');
    //}
    if (typeof confirmFunction != "function" || confirmFunction == undefined) {
        return new Error('No Confirm function was given');
    }

    switch (objOptions.type) {
        case "warning":
            objOptions.customClass = "warning";
            break;
        case "info":
            objOptions.customClass = "info";
            break;
        case "question":
            objOptions.customClass = "question";
            break;
        default:
            objOptions.customClass = ""
            break;
    }

    let defaults = {
        title: objOptions.title,
        html: objOptions.text || objOptions.html,
        type: objOptions.type,
        customClass: objOptions.customClass,
        showCancelButton: objOptions.showCancelButton || true,
        confirmButtonText: objOptions.confirmButtonText || 'Yes',
        cancelButtonText: objOptions.showCancelButton || 'No',
        reverseButtons: false,
        allowEscapeKey: false,
        allowEnterKey: true,
    };

    if (objOptions.icon == null) {
        defaults.icon = null;
    }

    swal.fire(defaults)
        .then(function (res) {
            if (res.hasOwnProperty("value")) 
                confirmFunction();

            if (denyFunction) 
                denyFunction();

            //res.value = res.value ? true : false;

            //if (res.value) {
            //    confirmFunction();
            //} else {
             
            //}

        });


} 

function SwalYes(objOptions, confirmFunction) {

    /*
        @param object objOptions
        @param function confirmFunction()
        @param function denyFunction()

        objOptions = {
            title: "Confirmation",      // String:
            type: "question",           // String: info, error, warning, question
            text: "question",           // String:
        }

    */


    //if (!objOptions.title) objOptions.title = "Confirmation";
    //if (!objOptions.title) objOptions.type = "question";

    //if (!objOptions.text) {
    //    return new Error('No text was given to SwalYesNo');
    //}
    //if (typeof confirmFunction != "function" || confirmFunction == undefined) {
    //    return new Error('No Confirm function was given');
    //}

    switch (objOptions.type) {
        case "warning":
            objOptions.customClass = "warning";
            break;
        case "info":
            objOptions.customClass = "info";
            break;
        case "question":
            objOptions.customClass = "question";
            break;
        case "success":
            objOptions.customClass = "success";
            break;
        default:
            objOptions.customClass = ""
            break;
    }

    let defaults = {
        title: objOptions.title,
        html: objOptions.text || objOptions.html,
        type: objOptions.type,
        customClass: objOptions.customClass,
        showCancelButton: false,
        confirmButtonText: objOptions.confirmButtonText || 'Yes',
        reverseButtons: false,
        allowEscapeKey: false,
        allowEnterKey: true,
        width: objOptions.width || 'auto',
    };

    if (objOptions.icon == null) {
        defaults.icon = null;
    }

    swal.fire(defaults)
        .then(function (res) {
            confirmFunction();
        });


} 

function swalConfirm(msg) {
    return new Promise((resolve) => {

        SwalYesNo({
            title: "Confirmation",      // String:
            type: "question",           // String: info, error, warning, question
            text: msg,           // String:
        }, function Confirm() {
            resolve(true);
        }, function Deny() {
            resolve(false);
        })

    })
}

function blockUi(element, message = "Loading...") {
    KTApp.block(element, {
        overlayColor: "#ffff",
        opacity: 0.8,
        type: "v2",
        state: "brand",
        message: message
    });
}

function unBlockUi(element) {
    KTApp.unblock(element);

    $(element).removeClass('modal-content-block');
}

function blinkElement(element) {
    element.addClass("blinking");
    setTimeout(() => { element.removeClass("blinking"); }, 1500);
}

var datepickerOption = function (inputs, _container = "body") {

    return {
        inputs: inputs || null,
        todayBtn: "linked",
        clearBtn: true,
        orientation: "bottom left",
        todayHighlight: true,
        container: _container,
        autoclose: true,
        templates:{
            leftArrow: '<i class="la la-angle-left"></i>',
            rightArrow: '<i class="la la-angle-right"></i>'
        }
    }
};

function badgeYesOrNo(bool, textOnly = false) {
    if (bool === true) {
        if (textOnly) {
            return 'Yes';
        } else {
            return '<span class="kt-badge kt-badge-yes kt-badge--inline kt-badge--pill">Yes</span>';
        }
    }
    else {
        if (textOnly) {
            return 'No';
        } else {
            return '<span class="kt-badge kt-badge-no kt-badge--inline kt-badge--pill">No</span>';
        }
    }
}

function ApiErrorException(res, container) {
    let errorMsg = "We're sorry, something went wrong with the request made.";
    if (res.hasOwnProperty('Message')) errorMsg = res.Message;
    if (res.hasOwnProperty('message')) errorMsg = res.message;
    if (res.hasOwnProperty('status_code') && res.status_code != null) errorMsg = res.status_code.reason;
    if (res.hasOwnProperty('error_description')) errorMsg = res.error_description + "</br>Please contact MIS/IT.";

    if (container) {
        unBlockUi(container);
    }

    toastrError(errorMsg);
}

/* NUMBER UTILITIES */
function formatToCurrency(number) {
    const fixedNumber = Number.parseFloat(number).toFixed(2);
    return String(fixedNumber).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function formatToDecimalPlaces(number, decimal = 2) {
    return Number.parseFloat(number).toFixed(decimal);
}
function formatToNumber(number) {
    return String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* COOKIE HELPERS */


/* STORAGE UTILITIES */
function getStorageItem(key) {
    return localStorage.getItem(key);
}

function clearStorage() {
    localStorage.clear();
}

function removeStorageItem(key) {
    localStorage.removeItem(key);
}

function setStorageItem(key, value) {
    localStorage.setItem(key, value);
}

/* INPUTMASKS GLOBAL */
function initDateInputMask(DOMObj) {
    DOMObj.find('.datepicker')
        .inputmask({
            alias: "datetime",
            inputFormat: 'mm/dd/yyyy',
            clearIncomplete: 1,
            positionCaretOnClick: 'select'
        });
}

function tinFormatInit() {
    $('.im-tinno')
        .inputmask({
            alias: "datetime",
            inputFormat: "mm/dd/yyyy",
            clearIncomplete: true,
            placeholder: ""
        });
}

function cellResponsiveWidth(desktopW, mobileW) {
    if (window.isMobile()) {
        return mobileW;
    } else {
        return desktopW;
    }
}

/* FORM UTILITIES */
let formUtil = {
    resetSaveForm: function (saveForm, _validated) {

        //console.log('resetting');
        saveForm.trigger('reset');
        saveForm.find('input[type=hidden]').val('0');
        saveForm.find('input[type=text]').val('');
        saveForm.find('textarea').val("");
        saveForm.find('input[type=radio]:not([value="No"])').prop('checked', false);
        saveForm.find('.radio-group').each(function (i, rbGroup) {
            $(rbGroup).find('input[type=radio]:first').prop('checked', true).change();
        });
        saveForm.find('input[type=checkbox]').each(function (i, cb) {
            $(cb).attr('checked', false);
            $(cb).next('input[type=hidden]').val('false');
        });
        saveForm.find('.selectpicker').each(function (i, select) {
            $(this).selectpicker('val', $(select).find('option:first').val());
            //stylize Selectpicker disabled
            if ($(this).hasClass('disabled')) {
                $(this).next('button').attr('disabled', true);
            }
        });

        if (_validated) {
            _validated.resetForm();
        }

        // removes border-danger class
        let errorElements = saveForm.find('.border-danger');
        errorElements.map(function (e) {
            $(errorElements[e]).removeClass('border-danger');
        });

        // removes text-danger class
        errorElements = saveForm.find('.text-danger:not(i)');
        errorElements.map(function (e) {
            $(errorElements[e]).removeClass('text-danger');
        });

    },
    getInputRecord: (form) => {
        if ($(form).length == 0) {
            console.error("formUtil.getInputRecord - No form DOM was given.");
            return;
        }

        let objParam = {};

        $(form).find('.record').each((i, el) => {
            let name = $(el).attr('name');
            let type = $(el).attr('type');
            let val = $(el).val();

            if (['checkbox', 'radio'].includes(type)) {
                val = $(el).prop('checked');
            }
            if (name != undefined) {
                objParam[name] = val;
            }
            else {
                if (IS_DEBUG) {
                    console.log($(el));
                }
            }

        });

        return objParam;
    },
    fillFormData: function (result, form, dateArray = null, callback) {

        //result = response.data
        let inputTypes = ['text', 'hidden', 'number'];

        //loop that assigns data to input/textarea/dropdowns/checkboxes with same 'name' attr
        // i = key | result = value
        for (let i in result) {

            let el = form.find("[name='" + i + "']");


            if (el !== undefined && el.length !== 0) {

                //radio inputs

                if ($(el).length > 1) {
                    //form.find(`[type=radio][name=${i}][value="${result[i]}"]`)
                    //    .prop('checked', true)
                    //    .change();
                    continue;
                }

                if ($(el).attr('type') === 'checkbox') {
                    $(el).attr('checked', result[i]).change();
                    form.find("[name='" + i + "'][type=hidden]").val(result[i]);
                }
                //else if ($(el).attr('type') === 'radio') {
                //    $(el).attr('checked', result[i]).change();
                //    form.find("[name='" + i + "'][type=hidden]").val(result[i]);
                //}
                else if ($(el).prop('nodeName') === 'SELECT') {

                    //manually change this part for dropdowns to match HTML text
                    if (result[i] !== "") {
                        //SELECT
                        $(el).selectpicker('val', result[i]);
                    }

                }
                else if (inputTypes.includes($(el).attr('type')) || $(el).prop('nodeName') === 'TEXTAREA') {

                    if (dateArray) {
                        if (dateArray.length > 0 && dateArray.includes(i)) {
                            $(el).val(convertDateMMDDYYYY(result[i]));
                            $(el).datepicker('update');
                        } else {
                            $(el).val(result[i]);
                        }
                    }
                    else {
                        $(el).val(result[i]);
                    }

                }
            }



        }

        if (callback !== undefined) {
            callback(result, form);
        }
    },
    updateCheckBoxValue: function (form) {
        form.find('input[type=checkbox]').each(function (i, cb) {
            $(cb).off('change')
                .on('change', function (e) {
                    let n = $(e.currentTarget).attr('name'),
                        v = $(e.currentTarget).prop('checked');
                    form.find('input[type=hidden][name=' + n + ']').val(v);
                    $(this).val(v);
                });

            let n = $(cb).attr('name'),
                v = $(cb).prop('checked');
            form.find('input[type=hidden][name=' + n + ']').val(v);
            $(cb).val(v);

        });
    },
    fixTabindex: function (form) {
        //let tabindex = 1;
        form.find('input,select,button').each(function () {
            let $input = $(this);

            if (this.type != "hidden" && !$input.is('[readonly]')) {
                $input.attr("tabindex", 1);
            } else {
                $input.attr("tabindex", -1);
            }
        });
    },
    selectTextOnFocus: function (form) {
        form.find('input[type=text], input[type=email], textarea').focus(function (e) {
            $(this).select();
        })
    },
    defaultUi: function (form, modal = null, options = null) {

        //let param = {
        //    firstInput: {
        //        element: "",
        //        type: "" // dropdown, input, 
        //    }
        //}

        if (!options) {
            debugError('No options was given to formUtil.defaultUi');
            return;
        }
        this.fixTabindex(form);
        this.selectTextOnFocus(form);

        try {
            if (modal) {
                modal.on('shown.bs.modal', e => {
                    firstFocus();
                })
            } 

            firstFocus();
            
        } catch (err) {
            debugError(err);
        }
        //first focus 

        function firstFocus() {
            if (options.hasOwnProperty("firstInput")) {
                switch (options.firstInput.type) {
                    case "dropdown":
                        $(options.firstInput.element).next().trigger('focus');
                        break;
                    case "input":
                        $(options.firstInput.element).trigger('focus');
                        break;
                    default:
                        break;
                }
            }
        }

    }
};

$.validator.addMethod("notEqualTo", function (value, element, param) {
    let notEqual = true;
    value = $.trim(value);

    if (param instanceof Array) {
        for (i = 0; i < param.length; i++) {
            if (value === $.trim($(param[i]).val())) {
                notEqual = false;
            }
        }
    }
    else if (typeof param == "function") {
        let compareValueWith = param();
        if (compareValueWith.toUpperCase() === value.toUpperCase()) {
            notEqual = false;
        }
    }
    else if (typeof param == "string") {
        if (value.toUpperCase() === $.trim(param).toUpperCase()) {
            notEqual = false;
        }
    }
    else {
        if (value.toUpperCase() === $.trim($(param).val()).toUpperCase()) {
            notEqual = false;
        }
    }

    return this.optional(element) || notEqual;
}, "Please enter a different value.");

$.validator.addMethod("sameWith", function (value, element, param) {
    let same = true;
    value = $.trim(value);

    //if (param instanceof Array) {
    //    for (i = 0; i < param.length; i++) {
    //        if (value !== $.trim($(param[i]).val())) {
    //            same = false;
    //        }
    //    }
    //}
    //else if (typeof param == "function") {
    //    let compareValueWith = param();
    //    if (compareValueWith !== value) {
    //        same = false;
    //    }
    //}
    //else if (typeof param == "string") {
    //    if (value !== $.trim(param)) {
    //        same = false;
    //    }
    //}
    //else {
    //    if (value !== $.trim($(param).val())) {
    //        same = false;
    //    }
    //}

    if (value !== $.trim(param)) {
        same = false;
    }

    //return this.optional(element) || same;
    return same;
}, "Please enter a different value.");

/* DATE UTILITIES */
function convertDateMMDDYYYY(date, returnOriginal = false) {
    if (moment(new Date(date)).format("MM/DD/YYYY") === "01/01/1900") {
        if (returnOriginal) {
            return moment(new Date(date)).format("MM/DD/YYYY");
        } else {
            return "//";
        }

    }
    return moment(new Date(date)).format("MM/DD/YYYY");
}

// Convert Datetime to hhmmAA
// 01:01 AM
function convertTimehhmmAA(date, returnOriginal = false) {
    if (moment(new Date(date)).format("MM/DD/YYYY") === "01/01/1900") {
        if (returnOriginal) {
            return moment(new Date(date)).format("hh:mm AA");
        } else {
            return "//";
        }

    }
    return moment(new Date(date)).format("hh:mm A");
}

// Convert Datetime to MM/DD/YYYY - hh:mm AA
// 01/01/1990 - 01:01 AM
function convertTimeMMDDYYYYhhmmAA(date, returnOriginal = false) {
    if (moment(new Date(date)).format("MM/DD/YYYY") === "01/01/1900") {
        if (returnOriginal) {
            return moment(new Date(date)).format("MM/DD/YYYY - hh:mm AA");
        } else {
            return "//";
        }

    }
    return moment(new Date(date)).format("MM/DD/YYYY - hh:mm A");
}

function convertDateYYYY(date, returnOriginal = false) {
    if (moment(new Date(date)).format("MM/DD/YYYY") === "01/01/1900") {
        if (returnOriginal) {
            return moment(new Date(date)).format("YYYY");
        } else {
            return "//";
        }

    }
    return moment(new Date(date)).format("YYYY");
}

function getSpecificAgefromBirthDate(birthdate) { //"MM/DD/YYYY


    let duration = moment.duration(moment().diff(moment(new Date(birthdate))));

    //get years 
    let years = Math.floor(duration.asYears());
    let months = Math.floor(duration.asMonths()) - (years * 12);
    let days = Math.round(duration.asDays() - (years * 365.25) - (months * 30.4167));
    //get duration of birthdate from start of year

    //let days = duration.days - years.toDays - months.toDays
    return years + " Yrs Old, " + months + " Month/s, " + days + " Day/s";

}

function getIntAgeFromBirthDate(birthdate) {
    let duration = moment.duration(moment().diff(moment(new Date(birthdate))));
    return Math.floor(duration.asYears());
}

// Convert Datetime to hmmA
// 1:01 AM
function convertTimehmmA(date) {
    return moment(new Date(date)).format("h:mm A");
}

// Convert Datetime to MM.DD hh:mm A
// 01.01 11:01 AM
function convertDateMMDDhhmmA(date) {
    return moment(new Date(date)).format("MM.DD hh:mm A");
}

// string: MM/DD/YYYY
function subtractDateV2(whatToSubtract = 'days' || 'months' || 'years', subtrahend = 0, dateToSubtract = dateToday()) {
    return dateToSubtract === "" ? convertDateMMDDYYYY(moment().subtract(subtrahend, whatToSubtract)) : convertDateMMDDYYYY(moment(dateToSubtract).subtract(subtrahend, whatToSubtract));
}

/* STRING UTILITIES */
String.prototype.toCapitalCasing = function () {
    return this.replace(/\w\S*/g, function (txt) { return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(); });
};

function utilPopOverDetails(strPopoverType, options) {
    //strPopoverType == "MEMBER", "CORPORATE", "BENEFIT PLAN"

    if (!validateOptions(options)) {
        throw new Error("Please check parameter option");
        return;
    }

    //let options = {
    //    selector: '', // str || jQuery obj "[data-popovermode='MEMBER_PROFILE'][data-toggle='popover']"
    //    getData(e) {
    //    },
    //    popOverAppendTitle: "",
    //    customPopOverTitle() { }, 
    //    ajaxParam: {}, //
    //    attrViewMore()
    //    onShownEvents()
    //}

    let defaultOptions = {
        viewMore: true,
        attrViewMore(data) {
            return "";
        }
    }

    //merge properties to default options
    options = Object.assign(defaultOptions, options);

    let popOverBody = "",
        popOverTitle = "",
        popDetailsFunc = function () {
            return {};
        },
        url = "";


    //EVENT
    $(options.selector).off('shown.bs.popover').on('shown.bs.popover', function (e) {

        let data = options.getData(e), profileData = null;

        if (typeof data != "object") {
            throw new Error("Data returned is not typeof object");
            return;
        }

        //SET DEFAULTS 
        switch (strPopoverType) {
            case "MEMBER":
                popOverTitle = "MEMBER PROFILE - ";
                urlSetter.replace('Action', 'get-member-profile').replace('Controller', 'enrolled-members').replace('Area', 'member-enrollment'),
                popDetailsFunc = function (data) {
                    return {
                        //"Claim Class": data.levelcode + ' - ' + data.levelname,
                        //"Employee No.": data.employeeno,
                        //"Card Number": data.cardnumber,
                        //"Occupation": data.occupation,
                        //"Philhealth No.": data.phno,
                        //"SSS No.": data.sssno,
                        //"TAX ID No.": data.tinno,
                        //"Home Phone No.": data.telephone,
                        //"Mobile No.": data.mobileno,
                        //"Office Phone No.": data.officephone,
                        //"FAX No.": data.officefax,
                        //"Email Address": data.emailaddress,

                        "Certificate No.": data.memberno,
                        "Member Type": data.membercategorydesc,
                        "Effectivity": convertDateMMDDYYYY(data.effectivity),
                        "Expiry": convertDateMMDDYYYY(data.expiry),
                        "Billing Class": data.billclasscode + ' - ' + data.billclassname,
                        "Claim Class": data.levelcode + ' - ' + data.levelname,
                        "Employee No.": data.employeeno,
                        "Card Number": data.cardnumber,
                        "Occupation": data.occupation.toUpperCase(),
                        "Philhealth No.": data.phno,
                        "SSS No.": data.sssno,
                        "TAX ID No.": data.tinno,
                        "Home Phone No.": data.telephone,
                        "Mobile No.": data.mobileno,
                        "Office Phone No.": data.officephone,
                        "FAX No.": data.officefax,
                        "Email Address": data.emailaddress,
                    }
                }
                break;
            default:
                break;
        }

        //SET POPOVER CUSTOM HEADER TITLE
        if (typeof options.customPopOverTitle == "function") {
            popOverTitle = options.customPopOverTitle(data);
        } else {
            popOverTitle = popOverTitle + options.popOverAppendTitle(data);
        }

        //SET POPOVER
        if ($('.modal.show').length > 0) {
            let popOverZIndex = $('.modal.show:last').css('z-index') + 1;
            $('.popover').css('z-index', popOverZIndex);
        } else {
            $('.popover').css('z-index', '1025');
        }

        //$('.popover .arrow').css('visibility', 'hidden');
        $('.popover-header').append(
            `<div class="k-head position-relative p-0" style="min-height: unset;">
                                    <h3 class="k-head__title custom__k-head-title" style="font-size: unset; max-width: 300px;">${popOverTitle.toUpperCase()}</h3>
                                </div>`);
        $('.popover-body').append(`<div class="spinner-border spinner-border-sm text-warning mx-auto d-block" role="status"> <span class="sr-only">Loading...</span> </div>`);

        // Use false for options.ajaxParam when options.getData already returns details for api
        if (options.ajaxParam == false) {
            showPopOverDetails(data);
        }
        else {
            GetProfileData(url, options.ajaxParam(data))
                .then(showPopOverDetails);
        }

        function showPopOverDetails(data) {
            let viewMoreAttr = options.attrViewMore(data),
                popDetailsObj = null;

            popDetailsObj = popDetailsFunc(data);

            popOverBody = popDetails(popDetailsObj);

            if (options.viewMore && typeof options.viewMore != "function") {
                popOverBody += `<a class='btn w-100  btn-primary text-center mt-3 view-more cursor-pointer btn-sm py-1 view-more-${strPopoverType.replace(/\s+/g, '-').toLowerCase()}' href="#" ${viewMoreAttr}>View More</a>`;
            }
            else if (typeof options.viewMore == "function") {
                popOverBody += `<div class="mt-3">${options.viewMore(data)}</div>`;
            }

            $('.popover-body').html(popOverBody);

            $('popover-body').find('.view-more:first').prop('profileData', profileData);

            let shownPopover = $(".popover");

            if (shownPopover.length > 0) {
                shownPopover = shownPopover[0];
                let b = shownPopover.getBoundingClientRect();
                if (b.bottom > $(window).height()) {

                    $('.popover').popover('update');

                    if ($('.popover-body').find('.view-more:first').is('a, .btn, button')) {
                        $('.popover-body').find('.view-more:first').focus();
                    }

                }

            }

            if ($('.popover-body').find('.view-more:first').is('a, .btn, button')) {
                $('.popover-body').find('.view-more:first').focus();

                if ($(options.selector).attr('data-popovermode') === 'LOA_DETAILS') {
                    let objSearchData = JSON.parse($('#hfObjSearchLoa').val());
                    if (objSearchData.issearch) {
                        $('.popover-body').find('.view-more:first').trigger('click');
                    }
                } else if ($(options.selector).attr('data-popovermode') === 'CLAIM_DETAILS') {
                    let objSearchData = JSON.parse($('#hfObjSearchClaim').val());
                    if (objSearchData.issearch) {
                        $('.popover-body').find('.view-more:first').trigger('click');
                    }
                }
            }

            //$('.popover').popover('update');
            if (typeof options.onShownEvents == "function") {
                options.onShownEvents($('.popover'), profileData);
            }
        }

        async function GetProfileData(apiURL, param) {
            return new Promise((resolve, reject) => {
                $.getJSON(
                    apiURL, param,
                    function (res) {
                        if (res.hasOwnProperty('data')) {
                            resolve(res.data);
                        } else {
                            ApiErrorException(res);
                            reject();
                        }
                    });
            });
        }


    });



    // str Popover type = "MEMBER", "CORPORATE", "PLAN"
    function validateOptions(options) {

        let err = 0;


        if (typeof options != "object") {
            return false;
        }


        if (typeof options.ajaxParam != "object"
            && typeof options.getData != "function"
        ) {
            err++;
            return false;
        }



        if (err === 0) {
            return true
        } else {
            return false;
        }


    }



}



