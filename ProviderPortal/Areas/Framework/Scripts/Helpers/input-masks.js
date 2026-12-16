let imasks = {
    _TELEPHONE: "99999-9999",
    _OLDTELEPHONE: "9999-9999",
    _MOBILE: "9999-9999999",
    _TIN: "999-999-999-999",
    _SSSNO: "99-9999999-9",
    _PHNO: "99-999999999-9",
}

let initInputMask = {
    alpha: function (params) {
        params.input.on("input", function () {
            var regexp = /[^a-zA-Z ]/g;
            if ($(this).val().match(regexp)) {
                $(this).val($(this).val().replace(regexp, ''));
            }
        });
    },
    numeric: function (params) {
        //initInputMask.numeric({
        //    input: $('#input'),
        //    min: 0,
        //    max: 999999999,
        //    defval: 0,
        //});
        params.min = params.min !== undefined ? params.min : 0;
        params.max = params.max !== undefined ? params.max : 999999999;
        params.defval = params.defval !== undefined ? params.defval : 0;
        params.allowminus = params.allowminus !== undefined ? params.allowminus : false;
        params.input.inputmask({
            alias: "numeric",
            min: params.min,
            max: params.max,
            default: params.defval,
            allowMinus: params.allowminus,
            positionCaretOnClick: "select",
        });

        params.input.on('focus', function () {
            if ($(this).val() == 0) {
                $(this).val('')
            }
            $(this).select();
        }).on('focusout', function () {
            if ($(this).val() == '') {
                $(this).val('0')
            }
        });

        params.input.val(params.defval);
    },
    decimal: function (params) {
        //initInputMask.decimal({
        //    input: $('#input'),
        //    integerDigits: 3,
        //    min: 0,
        //    max: 999999999,
        //    defval: 0,
        //});
        params.integerDigits = params.integerDigits !== undefined ? params.integerDigits : 3;
        params.min = params.min !== undefined ? params.min : 0;
        params.max = params.max !== undefined ? params.max : 999999999;
        params.defval = params.defval !== undefined ? params.defval : 0;
        params.allowminus = params.allowminus !== undefined ? params.allowminus : false;
        params.input.inputmask({
            integerDigits: params.integerDigits,
            groupSeparator: ".",
            alias: "numeric",
            placeholder: "0.00",
            autoGroup: !0,
            digits: 2,
            digitsOptional: !1,
            clearMaskOnLostFocus: !1,
            min: params.min,
            max: params.max,
            default: params.defval,
            allowMinus: params.allowminus,
            positionCaretOnClick: "select",
        });

        params.input.on('focus', function () {
            if ($(this).val() == 0 || $(this).val() == 0.00) {
                $(this).val('')
            }
            $(this).select();
        }).on('focusout', function () {
            if ($(this).val() == '') {
                $(this).val('0')
            }
        });

        params.input.val(params.defval);
    }
}
