"use strict";

const SignInPage = function () {

    let FormSignIn = {
        form: $('#formSignIn'),
        formEvents() {
            let _this = this;
            let form = _this.form;

            PasswordToggler(form.find("#divPassContainer"));

            form.find("#btnSignIn").click(e => {

                let postData = {
                    username: form.find("#txtUsername").val().trim(),
                    password: form.find("#txtPassword").val()
                };

                if (postData.username === "" || postData.password === "") {
                    toastrError("Please check your username or password.");
                    form.find("#txtUsername").focus();
                    return;
                }

                encrypt(postData.username, postData.password).then((result) => {
                    postData.username = result.encryptedUsername;
                    postData.password = result.encryptedPassword;
                    postData.sessionid = result.iv;

                    _this.signIn(postData, $('body'));
                });

                //_this.checkPasswordExpiry(postData.username, postData.password, $('body')).always(function (response) {
                //    if (response.hasOwnProperty('data')) {
                //        if (response.data >= 1 && response.data <= 5) {
                //            ChangePasswordModal.modal.modal('show', {
                //                modalProps: {
                //                    username: postData.username,
                //                    headertext: `Your password is about to expire in ${response.data.toString()} day(s), please update it now.`,
                //                    displaynotnow: true
                //                }
                //            });
                //        } else if (response.data <= 0) {
                //            _this.showWarningExpiredPw(postData.username);
                //        } else {
                //            _this.signIn(postData, $('body'));
                //        }
                //    }
                //});
            });

            form.find('#txtUsername').trigger('focus');

            async function encrypt(username, password) {
                const encoder = new TextEncoder();
                const _username = encoder.encode(username);
                const _password = encoder.encode(password);

                var uint8array = new TextEncoder().encode('gGvjaVFelFfPlLSK');
                var rawKey = new TextDecoder().decode(uint8array);

                const key = await crypto.subtle.importKey('raw', uint8array, { name: 'AES-GCM' }, false, ['encrypt']);

                const iv = crypto.getRandomValues(new Uint8Array(12));

                const encryptedUsername = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, _username);
                const encryptedPassword = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, _password);

                const encryptedBase64Username = btoa(String.fromCharCode(...new Uint8Array(encryptedUsername)));
                const encryptedBase64Password = btoa(String.fromCharCode(...new Uint8Array(encryptedPassword)));
                const ivBase64 = btoa(String.fromCharCode(...new Uint8Array(iv)));

                return {
                    encryptedUsername: encryptedBase64Username,
                    encryptedPassword: encryptedBase64Password,
                    iv: ivBase64,
                };
            }
        },
        hotkeys() {
            let form = this.form;

            form.find('#txtUsername, #txtPassword').on('keydown', e => {
                if (e.which == 13) {
                    form.find("#btnSignIn").click();
                }
            });
        },
        signIn(postData = {}, elBlockUi = $()) {
            let _this = this;
            let form = _this.form;


            blockUi(elBlockUi, 'Signing in...');

            $.ajax({
                type: "post",
                url: "/Home/SignIn/SignInUser",
                data: postData,
                success(res) {
                    if (res.hasOwnProperty("success")) {
                        //window.location.href = "/home/dashboard/";
                        //sessionStorage.setItem("heartbeat", new Date());
                       
                        if (res.isotp) {
                            VerifyOTPModal.modal.modal('show', {
                                verifyCallBack(res) {
                                    toastrSuccess(res.message);
                                    window.location.href = "/home/dashboard/";
                                    $('#formSignIn #txtUsername').val('');
                                    $('#formSignIn #txtPassword').val('');

                                    $('#formSignIn #txtUsername').focus();

                                },
                                labelVerify: res.message
                            });
                        }
                        else {
                            sessionStorage.setItem("heartbeat", new Date());
                            window.location.href = "/home/dashboard/";
                        }
                    } else {
                        unBlockUi($('body'));
                        if (res.hasOwnProperty("error") && res.hasOwnProperty("error_description")) {
                            switch (parseInt(res.error)) {
                                case 2000:
                                    toastrError(res.error_description);
                                    form.find("#txtPassword").val('').focus();
                                    break;
                                case 2001:
                                    toastrError(res.error_description);
                                    ActivationModal.modal.modal('show');
                                    break;
                                case 2002:
                                    LockedAccount.process(postData.username);
                                    break;
                                case 2003:
                                    _this.showWarningExpiredPw(postData.username);
                                    break;
                            }
                        } else {
                            ApiErrorException(res, elBlockUi);
                        }
                    }
                }
            }).fail((res) => {
                ApiErrorException(res, elBlockUi);
            });
        },
        showWarningExpiredPw(sUserName = '') {
            swal.fire({
                title: "Information",
                type: "info",
                html: 'User Password has been expired. Kindly update your password.',
                showConfirmButton: true,
                confirmButtonText: "Ok"
            }).then(function (result) {
                if (result.value) {
                    ChangePasswordModal.modal.modal('show', {
                        modalProps: {
                            username: sUserName,
                            headertext: 'Your password is already expired, please update it now.',
                            displaynotnow: false
                        }
                    });
                }
            });
        },
        checkPasswordExpiry(sUserName = '', sPw = '', elBlockUi = $()) {
            let _this = this;
            let modal = _this.modal;

            blockUi(elBlockUi, 'Checking password expiry...');

            return $.post(
                "/Home/SignIn/CheckPasswordExpiry", {
                    username: sUserName, password: sPw,
            }, function (response) {
                if (response.hasOwnProperty('data')) {
                    //
                } else {
                    ApiErrorException(response, elBlockUi);
                }
            }).fail(function (xhr, textStatus, errorThrown) {
                toastrError(textStatus + ': ' + xhr.status + ' ' + errorThrown);
                unBlockUi(elBlockUi);
            }).always(function () {
                unBlockUi(elBlockUi);
            });
        },
        init() {
            this.formEvents();
            this.hotkeys();
        }
    }

    let LockedAccount = {
        process(sUsername = '') {
            let _this = this;

            swal.fire({
                title: "Information",
                type: "info",
                html: 'After multiple failed log-in attempts, your account has been locked. Please reset your password. You will then receive an email containing your new password.',
                showConfirmButton: true,
                showCancelButton: true,
                confirmButtonText: "Reset Password"
            }).then(function (result) {
                if (result.value) {
                    _this.getSubscriptionNoCompany(sUsername, $('body')).always(function (response) {
                        if (response.hasOwnProperty('data')) {
                            let iSubscriptionNo = response.data.subscriptionno;
                            let sEmail = response.data.emailaddress;

                            _this.resetPassword(iSubscriptionNo, $('body')).always(function (response) {
                                if (response.hasOwnProperty('data')) {
                                    _this.sendEmail(iSubscriptionNo, sEmail, response.data, $('body')).always(function (response) {
                                        if (response.hasOwnProperty('data')) {
                                            SwalYes({
                                                title: "Password Reset Email Sent",
                                                type: "success",
                                                html: 'Your password has been reset. Please check your email address for your new password.',
                                                confirmButtonText: "Ok"
                                            }, function () { });
                                        }
                                    });
                                }
                            });
                        }
                    });
                }
            });
        },
        getSubscriptionNoCompany(sUsername = '', elBlockUi = $()) {
            blockUi(elBlockUi);

            return $.post(
                "/Home/SignIn/GetSubscriptionNoCompany", {
                    username: sUsername,
            }, function (response) {
                if (response.hasOwnProperty('data')) {
                    //
                } else {
                    ApiErrorException(response, elBlockUi);
                }
            }).fail(function (xhr, textStatus, errorThrown) {
                toastrError(textStatus + ': ' + xhr.status + ' ' + errorThrown);
                unBlockUi(elBlockUi);
            }).always(function () {
                unBlockUi(elBlockUi);
            });
        },
        resetPassword(iSubscriptionNo = 0, elBlockUi = $()) {
            blockUi(elBlockUi);

            return $.post(
                "/Home/SignIn/ResetPasword", {
                    subscriptionno: iSubscriptionNo
            }, function (response) {
                if (response.hasOwnProperty('data')) {
                    //
                } else {
                    ApiErrorException(response, elBlockUi);
                }
            }).fail(function (xhr, textStatus, errorThrown) {
                toastrError(textStatus + ': ' + xhr.status + ' ' + errorThrown);
                unBlockUi(elBlockUi);
            }).always(function () {
                unBlockUi(elBlockUi);
            });
        },
        sendEmail(iSubscriptionNo = 0, sEmail = "", sNewPassword = "", elBlockUi = $()) {
            blockUi(elBlockUi, 'Sending email...');

            return $.post(
                "/Home/SignIn/SendEmailResetPassword", {
                    subscriptionno: iSubscriptionNo, email: sEmail, newpassword: sNewPassword
            }, function (response) {
                if (response.hasOwnProperty('data')) {
                    //
                } else {
                    ApiErrorException(response, elBlockUi);
                }
            }).fail(function (xhr, textStatus, errorThrown) {
                toastrError(textStatus + ': ' + xhr.status + ' ' + errorThrown);
                unBlockUi(elBlockUi);
            }).always(function () {
                unBlockUi(elBlockUi);
            });
        },
    };

    let ChangePasswordModal = {
        modal: $("#changePasswordModal"),
        vars: {
            modalProps: {},
            validator: null
        },
        modalEvents() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find("#formChangePassword");

            modal.find('#btnNotNow').on('click', function () {
                FormSignIn.signIn({
                    username: FormSignIn.form.find("#txtUsername").val().trim(),
                    password: FormSignIn.form.find("#txtPassword").val()
                }, modal);
            });

            modal.find("#btnSubmit").click(() => {
                form.submit();
            });

            modal.on("show.bs.modal", event => {
                let data = event.relatedTarget.modalProps;
                if (data !== undefined) {
                    _this.vars.modalProps = data;

                    modal.find('#txtHeader').text(_this.vars.modalProps.headertext);

                    if (_this.vars.modalProps.displaynotnow) {
                        modal.find('#btnNotNow').show();
                    } else {
                        modal.find('#btnNotNow').hide();
                    }
                }
            });

            modal.on("hidden.bs.modal", e => {
                formUtil.resetSaveForm(modal.find("#formChangePassword"), _this.vars.validator);
            });
        },
        modalInputs() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find("#formChangePassword");

            formUtil.defaultUi(form, modal, {
                firstInput: {
                    element: modal.find('#txtOldPassword'),
                    type: "input"
                }
            });
        },
        validateAndSave() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find("#formChangePassword");

            _this.vars.validator = form.validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    oldpassword: {
                        required: true
                    },
                    newpassword: {
                        required: true,
                        minlength: 8,
                        maxlength: 15,
                        alphanumeric_special: true
                    },
                    confirmpassword: {
                        required: true,
                        equalTo: '#formChangePassword #txtNewPassword'
                    }
                },
                messages: {
                    oldpassword: {
                        required: 'Please specify Old Password.',
                    },
                    newpassword: {
                        required: 'Please specify New Password.',
                        minlength: "Password must contain a minimum of 8 characters.",
                        maxlength: "Password must contain a maximum of 15 characters.",
                        alphanumeric_special: "Password must contain ONE lowercase letter, ONE uppercase letter, ONE number and ONE special character."
                    },
                    confirmpassword: {
                        required: 'Please Confirm your New Password.',
                        equalTo: 'Passwords do not match.'
                    }
                },
                submitHandler: function (form) {
                    _this.checkPasswordCompany(_this.vars.modalProps.username, $(form).find('#txtOldPassword').val(), $(form).find('#txtNewPassword').val()).always(function (response) {
                        if (response.hasOwnProperty('data')) {
                            if (response.data.length === 0) {
                                toastrError('Invalid old password.');
                                $(form).find('#txtOldPassword').val('');
                                $(form).find('#txtOldPassword').trigger('focus');
                            } else {
                                switch (response.data[0].subscriptionno) {
                                    case -2:
                                        toastrError('New Password must not be the same from the old password.');
                                        $(form).find('#txtNewPassword').val('');
                                        $(form).find('#txtNewPassword').trigger('focus');
                                        break;
                                    default:
                                        blockUi($(form), 'Please wait...');

                                        let sPostData = $(form).serialize() + '&' + $.param({
                                            subscriptionno: response.data[0].subscriptionno
                                        });

                                        $.ajax({
                                            type: "post",
                                            url: "/Home/SignIn/UpdatePassword",
                                            data: sPostData,
                                        }).done(function (res) {
                                            if (res.hasOwnProperty("data")) {
                                                modal.modal('hide');
                                                toastrSuccess('Your password has been updated successfully.');
                                            } else {
                                                ApiErrorException(res);
                                            }
                                            unBlockUi($(form));
                                        }).fail((res) => {
                                            unBlockUi($(form));
                                            ApiErrorException(res);
                                        });
                                        break;
                                }
                            }
                        }
                    });
                }
            });
        },
        checkPasswordCompany(sUserName = '', sOldPw = '', sNewPw = '') {
            let _this = this;
            let modal = _this.modal;

            blockUi(modal.find('.modal-content'), 'Checking password first...');

            return $.post(
                "/Home/SignIn/CheckPasswordCompany", {
                    username: sUserName, oldpassword: sOldPw, newpassword: sNewPw,
            }, function (response) {
                if (response.hasOwnProperty('data')) {
                    //
                } else {
                    ApiErrorException(response, modal.find('.modal-content'));
                }
            }).fail(function (xhr, textStatus, errorThrown) {
                toastrError(textStatus + ': ' + xhr.status + ' ' + errorThrown);
                unBlockUi(modal.find('.modal-content'));
            }).always(function () {
                unBlockUi(modal.find('.modal-content'));
            });
        },
        init() {
            this.modalInputs();
            this.modalEvents();
            this.validateAndSave();
        }
    };

    let ForgotPassword = {
        modal: $('#forgotPasswordModal'),
        validator: null,
        modalEvents() {
            let _this = this;
            let modal = this.modal;

            modal.one("show.bs.modal", e => {
               
            });

            modal.on("shown.bs.modal", e => {
                modal.find('#txtUsername').trigger('focus');
            });

            modal.on("hidden.bs.modal", e => {
                modal.find('#txtUsername').val('');
                formUtil.resetSaveForm(modal.find("#formForgotPassword"), _this.validator);
            });

        },
        modalInputs() {
            let _this = this;
            let modal = this.modal;

            modal.find("#btnResetPassword").click(e => {
                modal.find("#formForgotPassword").submit();
            });

        },
        validate() {
            let _this = this;
            let modal = this.modal;

            _this.validator = modal.find("#formForgotPassword").validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    username: {
                        required: true
                    },
                },
                messages: {
                    username: "Please specify username."
                },
                errorPlacement: function (error, element) {
                    let n = $(element).attr('name');

                    $(element).parents(".input-parent:first").append(error);
                },
                submitHandler: form => {
                    blockUi(modal.find('.modal-content'), "Sending email...");

                    $.ajax({
                        type: "post",
                        url: "/Home/SignIn/ForgotPasssword",
                        data: $(form).serialize(),
                        success(res) {
                            if (res.hasOwnProperty("data")) {
                                modal.modal('hide');
                                SwalYes({
                                    title: "Password Reset Email Sent",
                                    type: "success",
                                    html: res.data.message,
                                    confirmButtonText: "Ok"
                                }, function () { });
                            }
                            else {
                                ApiErrorException(res);
                            }
                        }
                    }).always((res) => {
                        unBlockUi(modal.find('.modal-content'));
                    });
                }
            });
        },
        hotkeys() {
            let _this = this;
            let modal = this.modal;

            modal.find('#txtUserEmailAddress').on('keydown', e => {
                if (e.which == 13) {
                    modal.find("#btnResetPassword").click();
                }
            });

        },
        init() {
            this.modalEvents();
            this.modalInputs();
            this.validate();
            this.hotkeys();
        }
    }

    let ActivationModal = {
        modal: $('#activationModal'),
        validator: null,
        modalEvents() {
            let _this = this;
            let modal = this.modal;

            modal.one("show.bs.modal", e => {

            });

            modal.on("shown.bs.modal", e => {
                modal.find('#txtActivationCode').trigger('focus');
            });

            modal.on("hidden.bs.modal", e => {
                modal.find('#txtActivationCode').val('');
                formUtil.resetSaveForm(modal.find("#formActivation"), _this.validator);
            });

        },
        modalInputs() {
            let _this = this;
            let modal = this.modal;

            modal.find('#btnResend').on('click', function () {
                blockUi(modal.find('.modal-content'), 'Resending activation code...');

                let sPostData = $.param({
                    username: FormSignIn.form.find('#txtUsername').val()
                });

                $.ajax({
                    type: "post",
                    url: "/Home/SignIn/ResendActivationCode",
                    data: sPostData,
                    success(res) {
                        if (res.hasOwnProperty("data")) {

                            const isSuccess = res.success;
                            const title = isSuccess ? "Success" : "Failed";
                            const type = isSuccess ? "success" : "error";

                            SwalYes({
                                title,
                                type,
                                html: res.data.message,
                                confirmButtonText: "Ok"
                            }, function () {
                                    modal.find('#txtActivationCode').focus();
                            });



                        } else {
                            ApiErrorException(res);
                        }
                    }
                }).always((res) => {
                    unBlockUi(modal.find('.modal-content'));
                });
            });
        },
        validate() {
            let _this = this;
            let modal = this.modal;

            _this.validator = modal.find("#formActivation").validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    registrationcode: {
                        required: true
                    },
                },
                messages: {
                    registrationcode: "Kindly specify Activation Code."
                },
                errorPlacement: function (error, element) {
                    let n = $(element).attr('name');

                    $(element).parents(".input-parent:first").append(error);
                },
                submitHandler: form => {
                    blockUi(modal.find('.modal-content'));

                    let sPostData = $(form).serialize() + '&' + $.param({
                        username: FormSignIn.form.find('#txtUsername').val()
                    });

                    $.ajax({
                        type: "post",
                        url: "/Home/SignIn/Activate",
                        data: sPostData,
                        success(res) {
                            if (res.hasOwnProperty("data")) {
                                modal.modal('hide');
                                swal.fire({
                                    title: "Success",
                                    type: "success",
                                    html: "Your account has been activated successfully. You can now login." + '<br /><br />Signing you in...',
                                    showConfirmButton: false,
                                    timer: 2000,
                                    timerProgressBar: true,
                                    onClose: () => {
                                        FormSignIn.form.find('#btnSignIn').click();
                                    }
                                });
                            } else {
                                ApiErrorException(res);
                            }
                        }
                    }).always((res) => {
                        unBlockUi(modal.find('.modal-content'));
                    });
                }
            });
        },
        hotkeys() {
            let _this = this;
            let modal = this.modal;


        },
        init() {
            this.modalEvents();
            this.modalInputs();
            this.validate();
            this.hotkeys();
        }
    }

    let RegisterModal = {
        modal: $('#registerModal'),
        validator: null,
        vars: {
            accesscode:"",
            doctorinfo: null,
        },
        modalEvents() {
            let _this = this;
            let modal = this.modal;

            modal.one("show.bs.modal", e => {
                modal.find('input').val('');
            });

            modal.on("shown.bs.modal", e => {
                modal.find('#txtUsername').trigger('focus');
            });

            modal.on("hide.bs.modal", e => {
                _this.resetForm();
            });
        },
        modalInputs() {
            let _this = RegisterModal;
            let modal = _this.modal;
            let form = modal.find("#formRegister");

            modal.find('#txtMobileNo').on("keyup blur", function (e) {
                var fixedValue = $(this).attr("data-fixedvalue");
                if ($(this).val().indexOf(fixedValue) != 0) {
                    e.preventDefault();
                    $(this).val(fixedValue);
                }
            })

            modal.find("#txtAccessCode").on("input", async function (e) {
                e.preventDefault();
                _this.vars.accesscode = modal.find("#txtAccessCode").val().trim();

                if ($(this).val() == "") {
                    _this.resetForm();
                } else {
                    _this.resetForm();
                    modal.find("#txtAccessCode").val(_this.vars.accesscode);
                }
            })

            modal.find("#btnSeachAccesscode").click(async e => {

                _this.vars.accesscode = modal.find("#txtAccessCode").val().trim();
                let accesscode = modal.find("#txtAccessCode").val().trim();

                if (accesscode == "") {
                    toastrError("Please specify access code.");
                    return;
                }

                blockUi(modal.find(".modal-content"), "Checking access code...");
                let checkAccessCode = await _this.getAccessCode();
                _this.vars.doctorinfo = checkAccessCode.data;


                if (checkAccessCode.hasOwnProperty("data")) {
                    if (checkAccessCode.data.usertype == 2 || checkAccessCode.data.usertype == 3) {
                        modal.find(".non-doctor").removeClass("d-none");
                        modal.find(".doctor").addClass("d-none");
                        modal.find("#txtDoctorName").val("");
                        modal.find(".input-non-doctor").removeAttr("disabled");
                    } else {
                        modal.find(".non-doctor").addClass("d-none");
                        modal.find(".doctor").removeClass("d-none");
                        modal.find("#txtDoctorName").val(checkAccessCode.data.doctorname);
                        modal.find(".input-non-doctor").attr("disabled", "disabled");
                    }

                    modal.find("#txtUsername, #txtPassword, #txtConfirmPassword, #txtEmailAddress, #txtMobileNo").removeAttr("disabled");
                    modal.find("#chkRegistrationConfirm").prop("disabled", false);
                    modal.find("#btnSubmit").removeAttr("disabled");
                } else {
                    ApiErrorException(checkAccessCode);
                }
                    
            });


            modal.find("#btnSubmit").on("click", function (e) {
                e.preventDefault;

                form.submit();
            })

            modal.find("#viewTermsAndCondition").click(e => {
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

            PasswordToggler(modal.find("#divRegPassContainer"));
            PasswordToggler(modal.find("#divRegConfirmPassContainer"));
        },
        getAccessCode() {
            let _this = RegisterModal;
            let modal = _this.modal;

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    "/Home/SignIn/GetAccesscode",
                    {
                        accesscode: modal.find("#txtAccessCode").val()
                    },
                    function (res) {
                        resolve(res);
                        unBlockUi(modal.find(".modal-content"));
                    }
                );
            });
        },
        checkUsername() {
            let _this = RegisterModal;
            let modal = _this.modal;

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    "/Home/SignIn/CheckUsername",
                    {
                        username: modal.find("#txtUsername").val()
                    },
                    function (res) {
                        resolve(res);
                        unBlockUi(modal.find(".modal-content"));
                    }
                );
            });
        },
        checkEmail() {
            let _this = RegisterModal;
            let modal = _this.modal;

            return new Promise(async (resolve, reject) => {
                await $.getJSON(
                    "/Home/SignIn/CheckEmail",
                    {
                        emailaddress: modal.find("#txtEmailAddress").val()
                    },
                    function (res) {
                        resolve(res);
                        unBlockUi(modal.find(".modal-content"));
                    }
                );
            });
        },
        validate() {
            let _this = this;
            let modal = this.modal;

            $.validator.addMethod("noSpecialChars", function (value, element) {
                return this.optional(element) || /^[a-zA-Z0-9\s]+$/.test(value);
            }, "Special characters are not allowed.");

            $.validator.addMethod("phMobileStrict", function (value, element) {
                // Regular expression to match the format 63xxxxxxxxxx (starts with 63 and 10 digits)
                return this.optional(element) || /^63\d{10}$/.test(value);
            }, "Please enter a valid mobile number in the format 63XXXXXXXXXX.");

            _this.validator = modal.find("#formRegister").validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    username: {
                        required: true,
                        minlength: 8,
                        maxlength: 20,
                        alphanumeric: true
                    },
                    password: {
                        required: true,
                        minlength: 8,
                        maxlength: 15,
                        alphanumeric_special: true,
                        several_special_reject: true
                    },
                    confirmpassword: {
                        required: true,
                        equalTo: '#registerModal #txtPassword'
                    },
                    accesscode: {
                        required: true
                    },
                    firstname: {
                        required: function (element) { return (_this.vars.doctorinfo.usertype == 2 || _this.vars.doctorinfo.usertype == 3) },
                        noSpecialChars: true
                    },
                    lastname: {
                        required: function (element) { return (_this.vars.doctorinfo.usertype == 2 || _this.vars.doctorinfo.usertype == 3) },
                        noSpecialChars: true
                    },
                    miname: {
                        noSpecialChars: true
                    },
                    mobileno: {
                        required: true,
                        phMobileStrict: true
                    },
                    emailaddress: {
                        required: true,
                        valid_email: true
                    },
                },
                messages: {
                    username: {
                        required: 'Please specify Username.',
                        minlength: "Username must contain a minimum of 8 characters.",
                        maxlength: "Username must contain a maximum of 20 characters.",
                        alphanumeric: "Username can only contain letters or digits."
                    },
                    password: {
                        required: 'Please specify Password.',
                        minlength: "Password must contain a minimum of 8 characters.",
                        maxlength: "Password must contain a maximum of 15 characters.",
                        alphanumeric_special: "Password must contain ONE lowercase letter, ONE uppercase letter, ONE number and ONE special character.",
                        several_special_reject: "Password must NOT contain any of the following characters: ~`-=\;\"\"''+,.?/ or a space."
                    },
                    confirmpassword: {
                        required: 'Please Confirm your Password.',
                        equalTo: "Passwords do not match."
                    },
                    accesscode: {
                        required: 'Please specify Access Code.'
                    },
                    firstname: {
                        required: 'Please specify First Name.',
                        noSpecialChars: "Please avoid special characters."
                    },
                    lastname: {
                        required: 'Please specify Last Name.',
                        noSpecialChars: "Please avoid special characters."
                    },
                    miname: {
                        noSpecialChars: "Please avoid special characters."
                    },
                    emailaddress: {
                        required: 'Please specify Email Address.',
                        valid_email: 'Please enter a valid email address.'
                    },
                    mobileno: {
                        required: 'Please specify Mobile No.',
                        phMobileStrict: "Please enter a valid mobile number in the format 63XXXXXXXXXX."
                    },
                },
                errorPlacement: function (error, element) {
                    let n = $(element).attr('name');

                    if (n == "accesscode") {
                        error.addClass('text-danger').insertAfter(element.parent(".input-group"));
                        element.next().addClass('border-danger');
                    } else {
                        $(element).after(error);
                    }

                    
                },
                submitHandler: form => {

                    if (modal.find("#chkRegistrationConfirm").prop("checked") == false) {
                        toastrError("Please mark the HMS Provider Portal Terms and Condition to proceed with the registration process.");
                        return;
                    }

                    save();
                }
            });



            async function save() {

                let sUrl = "", fullname = "";

                if (_this.vars.doctorinfo.usertype == 2 || _this.vars.doctorinfo.usertype == 3) {
                    sUrl = "/Home/SignIn/RegisterNonDoctor";
                    fullname = modal.find("#txtLastName").val().trim() + ", " + modal.find("#txtFirstName").val().trim() + " " + modal.find("#txtMiName").val().trim();
                } else {
                    sUrl = "/Home/SignIn/Register";
                    fullname = _this.vars.doctorinfo.doctorname;
                }
                
                blockUi(modal.find('.modal-content'), "Checking user name...");
                let checkUsername = await _this.checkUsername();
                if (!checkUsername.hasOwnProperty("data")) {
                    ApiErrorException(checkUsername);
                    return;
                }

                
                blockUi(modal.find('.modal-content'), "Checking email address...");
                let checkEmail = await _this.checkEmail();
                if (!checkEmail.hasOwnProperty("data")) {
                    ApiErrorException(checkEmail);
                    return;
                }

                let postData = {
                    username: modal.find("#txtUsername").val(),
                    password: modal.find("#txtPassword").val(),
                    fullname: fullname,
                    emailaddress: modal.find("#txtEmailAddress").val(),
                    accesscode: modal.find("#txtAccessCode").val(),
                    mobileno: modal.find("#txtMobileNo").val(),
                    doctorcode: _this.vars.doctorinfo.doctorcode,
                }

                blockUi(modal.find('.modal-content'), "Registering your account...");
                $.ajax({
                    type: "post",
                    url: sUrl,
                    data: postData,
                    success(res) {

                        modal.modal('hide');
                        SwalYes({
                            title: "Register Success!",
                            type: "success",
                            html: "Registration Successful. Please check your email address for your activation code.",
                            confirmButtonText: "Ok"
                        }, function () { });
                       
                    }
                }).always((res) => {
                    unBlockUi(modal.find('.modal-content'));
                });
            }
        },
        resetForm: function () {
            let _this = RegisterModal;
            let modal = _this.modal;
            formUtil.resetSaveForm(modal.find("#formRegister"), _this.validator);

            modal.find(".doctor, .non-doctor").removeClass("d-none");
            modal.find("input[type='text']:not(.accesscode)").attr("disabled", true);
            modal.find("input[type='password']:not(.accesscode)").attr("disabled", true);
            modal.find("input[type='email']:not(.accesscode)").attr("disabled", true);
            modal.find("#chkRegistrationConfirm").prop("disabled", true);
            modal.find("#btnSubmit").attr("disabled", true);

            ResetPasswordToggler(modal.find("#divRegPassContainer"));
            ResetPasswordToggler(modal.find("#divRegConfirmPassContainer"));
        },
        hotkeys() {
            let _this = this;
            let modal = this.modal;

        },
        init() {
            RegisterModal.modalEvents();
            RegisterModal.modalInputs();
            RegisterModal.validate();
            RegisterModal.hotkeys();
        }
    }

    let RegisterNonDoctorModal = {
        modal: $('#registerNonDoctorModal'),
       
        vars: {
            formData: null,
            validator: null,
        },
        modalEvents() {
            let _this = RegisterNonDoctorModal;
            let modal = _this.modal;

            modal.one("show.bs.modal", e => {

                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #registerNonDoctorModal');
                    return;
                }
                try {
                    _this.vars.formData = e.relatedTarget.modalProps.data;

                }
                catch (err) {
                    debugError(err);
                }

            });

            modal.on("shown.bs.modal", e => {
                modal.find('#txtUsername').trigger('focus');
            });

            modal.on("hidden.bs.modal", e => {
                formUtil.resetSaveForm(modal.find("#formRegisterNonDoctor"), _this.validator);

            });
        },
        modalInputs() {
            let _this = RegisterNonDoctorModal;
            let modal = _this.modal;

        },
        validate() {
            let _this = this;
            let modal = this.modal;

            _this.vars.validator = modal.find("#formRegisterNonDoctor").validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    firstname: {
                        required: true
                    },
                    lastname: {
                        required: true
                    },
                    telephone: {
                        required: true
                    },
                },
                messages: {
                    firstname: {
                        required: 'Please specify First Name.'
                    },
                    lastname: {
                        required: 'Please specify Last Name.'
                    },
                    telephone: {
                        required: 'Please specify Telephone.',
                    },
                },
                errorPlacement: function (error, element) {
                    let n = $(element).attr('name');

                    $(element).parents(".input-parent:first").append(error);
                },
                submitHandler: form => {
                    blockUi(modal.find('.modal-content'), "Registering your account...");

                    _this.vars.formData.fullname =  modal.find("#txtLastName").val().trim() + ", " + modal.find("#txtFirstName").val().trim() + " " + modal.find("#txtMiddleName").val().trim();
                    _this.vars.formData.telephone = modal.find("#txtTelephone").val();

                    $.ajax({
                        type: "post",
                        url: "/Home/SignIn/RegisterNonDoctor",
                        data: _this.vars.formData,
                        success(res) {
                            if (res.hasOwnProperty("data")) {

                                modal.modal('hide');
                             
                                SwalYes({
                                    title: "Register Success!",
                                    type: "success",
                                    html: "Registration Successful. Please check your email address for your activation code.",
                                    confirmButtonText: "Ok"
                                }, function () {
                                        $("#registerModal").modal('hide');
                                });
                            } else {
                                ApiErrorException(res);
                            }
                        }
                    }).always((res) => {
                        unBlockUi(modal.find('.modal-content'));
                    });
                }
            });
        },
        hotkeys() {
            let _this = this;
            let modal = this.modal;

        },
        init() {
            this.modalEvents();
            this.modalInputs();
            this.validate();
            this.hotkeys();
        }
    }

    let VerifyOTPModal = {
        modal: $("#modalVerifyOTP"),
        vars: {
            modalProps: {},
            validator: null,
            cancel: false,
        },
        modalEvents() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find("#formVerifyOTP");

            modal.on("show.bs.modal", event => {
                modal.find('#txtOTP').focus();

            });

            modal.on('show.bs.modal', e => {
                _this.verifyCallBack = e.relatedTarget.verifyCallBack;
                _this.maskedMobile = e.relatedTarget.maskedMobile;

                modal.find('#txtOTP').val("");
                modal.find('#labelVerify').text(e.relatedTarget.labelVerify);


            })

            modal.on("hidden.bs.modal", e => {
            });

            modal.find('#btnResendOtp').click(e => {
                _this.initCountdownTimer();
                _this.resendOTP();
            })
        },
        modalInputs() {
            let _this = VerifyOTPModal;
            let modal = _this.modal;

            modal.find('#txtOTP').inputmask({ mask: "999999" });

            modal.find('#txtOTP').on('keydown', e => {
                if (e.which == 13) {
                    modal.find('#btnSubmitOTP').click();
                }
            });

            modal.find('#btnSubmitOTP').click(e => {

                e.stopImmediatePropagation();
                e.preventDefault();

                modal.find("#formVerifyOTP").submit();

            })

            modal.find('#btnCancel').click(e => {

                let init = async function () {

                    let isCancel = await swalConfirm("Are you sure you want to cancel from logging in to Provider Portal?", "warning")

                    if (isCancel) {
                        _this.vars.cancel = true;
                        modal.modal('hide');
                        unBlockUi($('body'));
                        //Send API to clear out previous login information
                    }

                }()

            })
        },
        validateAndSave() {
            let _this = this;
            let modal = _this.modal;
            let form = modal.find("#formVerifyOTP");

            _this.vars.validator = form.validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {

                },
                messages: {

                },
                submitHandler: function (form) {
                    blockUi(modal.find('.modal-content'), "Verifying OTP...");
                    _this.verifyOTP();
                }
            });
        },
        resendOTP() {
            let _this = VerifyOTPModal;
            let modal = _this.modal;

            $.ajax({
                type: "POST",
                url: "/resend-otp",
            }).done(function (res) {
                if (res.error) {
                    ApiErrorException(res);
                }
            }).always(function (data, textStatus, xhr) {

            });

        },
        verifyOTP() {
            let _this = VerifyOTPModal;
            let modal = _this.modal;

            $.ajax({
                type: "POST",
                url: "/verify-otp",
                data: {
                    otp: modal.find('#txtOTP').val()
                }
            }).done(function (res) {
                if (res.error) {
                    toastrError("OTP is invalid. Please try again.");
                    //_this.verifyCallBack(res, modal);
                    console.log("TEST");

                }
                else {
                    _this.verifyCallBack(res, modal);
                    modal.modal('hide');
                    //toastrError("OTP is invalid. Please try again.");
                }
            }).always(function (data, textStatus, xhr) {
                unBlockUi(modal.find('.modal-content'))
            });

        },
        initCountdownTimer() {
            let _this = VerifyOTPModal;
            let modal = _this.modal;

            let maxSec = 30;


            modal.find('#btnResendOtp').hide();
            modal.find('#lblTimerResendOtp').show();

            _this.timerResend = setInterval(() => {
                maxSec--;

                if (_this.vars.cancel) {
                    maxSec = 0;
                }

                modal.find('#lblTimerResendOtp').text(`Please wait for ${maxSec}s`);

                if (maxSec == 0) {
                    clearInterval(_this.timerResend);
                    modal.find('#btnResendOtp').show();
                    modal.find('#lblTimerResendOtp').hide();

                    maxSec = 30;
                    modal.find('#lblTimerResendOtp').text(`Please wait for ${maxSec}s`);
                }

            }, 1000);

        },
        init() {
            this.modalInputs();
            this.modalEvents();
            this.validateAndSave();
        }
    };

    function PasswordToggler(formGroup) {
        let checkBox = $("<input type='checkbox' checked/>");
        checkBox.css('display', 'none');
        checkBox.addClass('password_checkbox');
        formGroup.prepend(checkBox);

        formGroup.find('.password_toggler:first').find('.hide').css('display', '');
        formGroup.find('.password_toggler:first').on('click', e => {
            checkBox.click();
        });
        checkBox.on('change', e => {
            let isToggled = $(e.currentTarget).prop('checked');
            if (isToggled) {
                formGroup.find('.password_input').attr('type', 'password');
            } else {
                formGroup.find('.password_input').attr('type', 'text');
            }
        });
    }

    function ResetPasswordToggler(formGroup) {
        if (formGroup.find('.password_checkbox').is(':not(:checked)')) {
            formGroup.find('.password_toggler').trigger('click');
        }
    }

    return {
        init() {
            FormSignIn.init();
            ForgotPassword.init();
            RegisterModal.init();
            RegisterNonDoctorModal.init();
            ActivationModal.init();
            ChangePasswordModal.init();
            VerifyOTPModal.init();
        }
    }
}();

$(document).ready(() => {
    SignInPage.init();
});