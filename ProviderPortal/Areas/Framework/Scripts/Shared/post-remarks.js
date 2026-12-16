let PostRemarks = function () {

    let PostRemarksModal = {
        modal: $('#modalPostRemarks'),
        declarations: {
            modalProps: null,
            validateForm: null,
        },
        modalEvents() {
            let _this = PostRemarksModal;
            let modal = _this.modal;
            let objVar = _this.declarations;
            let formPostRemarks = modal.find('#formPostRemarks');

            modal.on('show.bs.modal', e => {
                if (!e.relatedTarget.hasOwnProperty('modalProps')) {
                    debugError('DEBUG: No modal props was given to #modalPostRemarks');
                    return;
                }

                try {
                    objVar.modalProps = e.relatedTarget.modalProps;
                }
                catch (err) {
                    debugError(err);
                }
            });

            modal.find("#btnSubmit").click(() => {
                formPostRemarks.submit();
            });

            modal.on("hidden.bs.modal", e => {
                formUtil.resetSaveForm(formPostRemarks, objVar.validateForm);
            });
        },
        validationAndSave() {
            let _this = PostRemarksModal;
            let modal = _this.modal;
            let objVar = _this.declarations;
            let formPostRemarks = modal.find('#formPostRemarks');

            objVar.validateForm = formPostRemarks.validate({
                debug: false,
                errorElement: "small",
                errorClass: "invalid",
                rules: {
                    remarks: {
                        required: true
                    }
                },
                messages: {
                    remarks: 'Please specify Remarks.'
                },
                submitHandler: function (form) {

                    swal.fire({
                        title: S_CONFIRMATION,
                        text: 'Are you sure you want to revert this record as For Processing?',
                        type: 'question',
                        showCancelButton: true,
                        confirmButtonText: 'Yes',
                        cancelButtonText: 'No',
                        onOpen: function (swalElement) {
                            $(document).one('keydown', swalElement, function (event) {
                                switch (event.which) {
                                    case 13: // ENTER
                                        event.preventDefault();
                                        $(swalElement).find('button.swal2-confirm').trigger('click');
                                        break;
                                    case 27: // ESCAPE
                                        event.preventDefault();
                                        $(swalElement).find('button.swal2-cancel').trigger('click');
                                        break;
                                }
                            });
                        }
                    }).then(function (result) {

                        if (result.value) {
                            blockUi(formPostRemarks, 'Saving...');
                            $.ajax({
                                type: 'POST',
                                url: urlSetter.replace('Action', 'status/update').replace('Controller', 'underwriting').replace('Area', 'underwriting'),
                                data: {
                                    uwcode: objVar.modalProps.data.uwcode,
                                    statuscode: 2,
                                    remarks: modal.find('#txtRemarks').val(),
                                }
                            }).done(function (res, textStatus, xhr) {
                                if (res.hasOwnProperty('data')) {

                                    let description = "Tagged Case No. " + objVar.modalProps.data.uwno + " as Revert For Processing"

                                    $.ajax({
                                        type: 'POST',
                                        url: urlSetter.replace('Action', 'save/eventlogs').replace('Controller', 'underwriting').replace('Area', 'underwriting'),
                                        data: {
                                            logcode: 0,
                                            uwcode: objVar.modalProps.data.uwcode,
                                            description: description,
                                            postedby: objVar.modalProps.data.postedby
                                        }
                                    })

                                    let username = $('h2.profile-user-name').html();
                                    let objReturn = []

                                    objReturn.push({
                                        "description": username + ": Tagged Case No. " + objVar.modalProps.data.uwno + " as Revert For Processing"
                                    });

                                    $.ajax({
                                        type: "POST",
                                        url: urlSetter.replace('Action', 'save/journal').replace('Controller', 'underwriting').replace('Area', 'underwriting'),
                                        async: false,
                                        data: {
                                            detno: 0,
                                            uwcode: objVar.modalProps.data.uwcode,
                                            uwjournallists: JSON.stringify(objReturn)
                                        }
                                    });

                                    toastrSuccess('Successfully revert this Record as For Processing!')
                                    //_this.vars.dt.reload();

                                    modal.modal('hide');

                                    if (typeof objVar.modalProps.saveCallback == "function") {
                                        objVar.modalProps.saveCallback();
                                    }

                                    if ($('#dtForApprovalMemberListLedger').prop('isKDatatable')) {
                                        localStorage.clear();
                                        $('#dtForApprovalMemberListLedger').KTDatatable().reload();
                                    }

                                } else {
                                    if (res.hasOwnProperty('error')) {
                                        var errMsg = res.description;
                                        toastrError(errMsg)
                                    }
                                }
                            }).fail(function (xhr, textStatus) {
                                toastrError(textStatus);
                            }).always(function (res, textStatus, xhr) {
                                unBlockUi(formPostRemarks);
                            });
                        }
                        else {

                        }
                    });
                }
            })
        },
        init() {
            PostRemarksModal.modalEvents();
            PostRemarksModal.validationAndSave();
        }
    }

    return {
        init() {
            PostRemarksModal.init();
        }
    }
}();

$(document).ready(function () {
    PostRemarks.init();
});