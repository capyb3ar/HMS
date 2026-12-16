$.validator.addMethod("passwordRules", function (value, element, param) {

    console.log(param);

    if (typeof param !== "object") {
        console.error("passwordRules did not receive the proper parameters");
        return false;
    } 

    if (!param.hasOwnProperty("ruleContainer")) {
        console.error("passwordRules did not receive ruleContainer jQuery Object");
        return false;
    }


    if (!param.hasOwnProperty("ruleset")) {
        console.error("passwordRules did not receive object ruleset");
        return false;
    }


    const RuleContainer = param.ruleContainer;
    //return true;

    if (rule_one(value)) {
        validInput(RuleContainer.find('#rule1'));
    } else {
        invalidInput(RuleContainer.find('#rule1'));
    }

    if (rule_two(value)) {
        validInput(RuleContainer.find('#rule2'));
    } else {
        invalidInput(RuleContainer.find('#rule2'));
    }

    if (rule_three(value)) {
        validInput(RuleContainer.find('#rule3'));
    } else {
        invalidInput(RuleContainer.find('#rule3'));
    }

    if (rule_four(value)) {
        validInput(RuleContainer.find('#rule4'));
    } else {
        invalidInput(RuleContainer.find('#rule4'));
    }

    if (rule_five(value)) {
        validInput(RuleContainer.find('#rule5'));
    } else {
        invalidInput(RuleContainer.find('#rule5'));
    }

    if (rule_one(value) && rule_two(value) && rule_three(value) && rule_four(value) && rule_five(value)) {
        //modal.find('#txtConfirmPassword').removeAttr('disabled');
        return true;
    } else {
        return false;
        //modal.find('#txtConfirmPassword').attr('disabled', true);
    }

    function validInput(ruleId) {
        ruleId.removeClass('text-danger');
    }
    function invalidInput(ruleId) {
        ruleId.addClass('text-danger');
    }
    function rule_one(string) {
        // 8 or more characters
        if (param.ruleset.hasOwnProperty("one")) {
            if (!param.ruleset.one) {
                return true;
            }
        }

        if (string.length >= 8) {
            return true;
        }
        else {
            return false;
        }
    }
    function rule_two(string) {
        //Should not contain part of the User Name or User Code

        if (param.ruleset.hasOwnProperty("two")) {
            if (!param.ruleset.two) {
                return true;
            }
        }

        string = string.toLowerCase();
        var char1 = modal.find('#txtUserCode').val().toLowerCase();
        var char2 = modal.find('#txtUserName').val().toLowerCase();

        if (string.includes(char1) || string.includes(char2)) {
            return false;
        } else {
            return true;
        }
       


    }
    function rule_three(string) {

        if (param.ruleset.hasOwnProperty("three")) {
            if (!param.ruleset.three) {
                return true;
            }
        }


        var upper = /[A-Z]/;
        var lower = /[a-z]/;

        if (upper.test(string) && lower.test(string)) {
            return true;
        } else {
            return false;
        }

        return true;
    }
    function rule_four(string) {
        // Should be a combination of Alpha, Numeric and Special characters

        if (param.ruleset.hasOwnProperty("four")) {
            if (!param.ruleset.four) {
                return true;
            }
        }


        var alphaChars = /^[a-zA-Z\W\d]*$/;
        var specialChars = /[!@#$%^&*()_\[\]{}:\|<>]/;
        var numericChars = /\d/;

        if (alphaChars.test(string) && specialChars.test(string) && numericChars.test(string)) {
            return true;
        } else {
            return false;
        }

    }
    function rule_five(string) {
        // Should not contain any of the following characters: ~`-=\;""''+,.?/ or a space
        if (param.ruleset.hasOwnProperty("five")) {
            if (!param.ruleset.five) {
                return true;
            }
        }


        var specialchar = /[=;\\~`"'\-\+,\.?\/\s]/;

        if (specialchar.test(string)) {
            return false;
        } else {
            return true;
        }
    }


}, "");


$.validator.addMethod("isObjectNull", function (value, element, param) {

    if (param) {
        return true;
    }
    else {
        return false;
    }

}, "Object is null");

$.validator.addMethod("alphanumeric", function (value, element) {
    return this.optional(element) || /^[a-zA-Z0-9]+$/.test(value);
}, "Must contain letters or digits only.");

$.validator.addMethod("alphanumeric_special", function (value, element) {
    return this.optional(element) || /((?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*\W))/.test(value);
}, "Must contain ONE lowercase letter, ONE uppercase letter, ONE number and ONE special character.");

$.validator.addMethod("valid_email", function (value, element) {
    return this.optional(element) || /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/.test(value);
}, "Must be a valid e-mail address.");

$.validator.addMethod("several_special_reject", function (value, element) {
    return this.optional(element) || !(/[=;\\~`"'\-\+,\.?\/\s]/.test(value));
}, "Must not contain ~`-=\;\"'+,.?/ or a space");