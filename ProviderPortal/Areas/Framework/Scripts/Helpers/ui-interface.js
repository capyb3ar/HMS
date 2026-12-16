let floatingBefore = {
    'top': '25px',
    'font-size': '13px',
    'opacity': '0.75'
};
let floatingAfter = {
    'top': '0px',
    'font-size': '10px',
    'opacity': '1'
};
let floatingInputGroupAfter = {
    'top': '0px',
    'font-size': '10px',
    'opacity': '1'
};
let floatingInputGroupBefore = {
    'top': '25px',
    'font-size': '13px',
    'opacity': '0.75'
};

$('select').on('change', function (e) {
    let sValue = this.value;
    if (sValue !== "") {
        $(this).parent().find(".floating-label").css(floatingAfter);
    } else {
        $(this).parent().find(".floating-label").css(floatingBefore);
    }
});

$('.dpicker').datepicker({
    autoclose: true
}).on('hide', function (ev) {
    let sValue = this.value;
    if (sValue !== "") {
        $(this).parent().parent().find(".floating-label").css(floatingAfter);
    } else {
        $(this).parent().parent().find(".floating-label").css(floatingBefore);
    }
});

$('.ypicker').datepicker({
    autoclose: true,
    format: "yyyy",
    viewMode: "years",
    minViewMode: "years"
}).on('hide', function (ev) {
    let sValue = this.value;
    if (sValue !== "") {
        $(this).parent().parent().find(".floating-label").css(floatingAfter);
    } else {
        $(this).parent().parent().find(".floating-label").css(floatingBefore);
    }
});

$('.ypicker-secondary').datepicker({
    autoclose: true,
    format: "yyyy",
    viewMode: "years",
    minViewMode: "years"
}).on('hide', function (ev) {
    let sValue = this.value;
    if (sValue !== "") {
        $(this).parent().parent().find(".floating-label-secondary").css(floatingAfter);
    } else {
        $(this).parent().parent().find(".floating-label-secondary").css(floatingBefore);
    }
});

$('.user-input-wrp input, .user-input-wrp select').on('focus', function (e) {
    $(this).parents('.user-input-wrp').find(".floating-label").css(floatingAfter);
}).on('focusout', function (e) {
    let sValue = this.value;
    if (sValue !== "") {
        $(this).parents('.user-input-wrp').find(".floating-label").css(floatingAfter);
    } else {
        $(this).parents('.user-input-wrp').find(".floating-label").css(floatingBefore);
    }
});
//floating label for input groups
$('.user-input-wrp .input-group input').on('focus', function (e) {
    $(this).parents('.user-input-wrp').find(".floating-label").css(floatingAfter);
    $(this).parents('.user-input-wrp').find(".floating-label-rad").css(floatingInputGroupAfter);
}).on('focusout', function (e) {
    let sValue = this.value;
    if (sValue !== "") {
        $(this).parents('.user-input-wrp').find(".floating-label").css(floatingAfter);
        $(this).parent().parent().find(".floating-label-rad").css(floatingInputGroupAfter);
    } else {
        $(this).parents('.user-input-wrp').find(".floating-label").css(floatingBefore);
        $(this).parents('.user-input-wrp').find(".floating-label-rad").css(floatingInputGroupBefore);
    }
});

$('input[type="radio"]').on('click', function (e) {
    let txtinput = $(this).parent().parent().parent().find('.rad-txt');
    if ($(this).is(':checked')) {
        if (txtinput.length > 0) {
            txtinput.prop('disabled', false);
            txtinput.focus();
        }
    } else {
        if (txtinput.length > 0) {
            txtinput.prop('disabled', true);
        }
    }
});

$('.rb-full-btn[type="radio"]').on('change', function (e) {
    let elParent = $(this).parent().parent();
    let elname = $(this).attr('name');
    let arrBtns = $('.rb-full-btn[name="' + elname + '"]')
    $.each(arrBtns, function (e) {
        $(this).parent().parent().css({
            'color': '#4A9C73',
            'background-color': '#f9f9fa'
        });
    });

    if ($(this).is(':checked')) {
        if (elParent.length > 0) {
            elParent.css({
                'color': '#fff',
                'background-color': '#4A9C73'
            });
            elParent.removeClass('text-fruitsalad');
        }
    } else {
        if (elParent.length > 0) {
            elParent.css({
                'color': '#4A9C73',
                'background-color': '#f9f9fa'
            });
        }
    }
});

$(".cb").on('click', function (e) {
    let elParent = $(this).parent().parent();
    let elCbLabel = elParent.parent().find('.cb-label');
    if ($(this).is(':checked')) {

        if (elCbLabel.length > 0) {
            elCbLabel.css({
                'color': '#fff',
                'background-color': '#4A9C73'
            });
            elCbLabel.removeClass('text-fruitsalad');
        }
    } else {

        if (elCbLabel.length > 0) {
            elCbLabel.css({
                'color': '#4A9C73',
                'background-color': '#f9f9fa'
            });
        }
    }
});

//$(".radio-input").on('focus', (e) => {
//    $(e.target).parents('.radio-input-group').find('input[type=radio]').trigger('click');
//})

$(".cb-input").on('input propertychange', (e) => {
    if ($(e.target).val() === "") {
        $(e.target).parents('.cb-input-group').find('input[type=checkbox]').prop('checked', false);
    } else {
        $(e.target).parents('.cb-input-group').find('input[type=checkbox]').prop('checked', true);
    }
})

let initToolTip = function () {
        $('[data-toggle="tooltip"]').each((i, el) => {
            el = $(el);
            el.tooltip({
                trigger: 'hover focus',
                delay: { "show": 0, "hide": 80 },
                //container: el.parent()
            });
        });

};
initToolTip();

$(document).on('hidden.bs.modal', function (event) {
    if ($('.modal:visible').length) {
        $('body').addClass('modal-open');
    }
});

function ModalStacking() {

    $(document).on('show.bs.modal', '.modal', function (event) {
        let zIndex = parseInt($('.modal:visible:last').css('z-index')) + (10 * $('.modal:visible').length);
        //var zIndex = 1040 + (10 * $('.modal:visible').length);
        $(this).css('z-index', zIndex);
        setTimeout(function () {
            $('.modal-backdrop').not('.modal-stack')
                .css('z-index', zIndex - 1).addClass('modal-stack');
        }, 0);
    });

    $(document).on('show.bs.modal', '.modal', function (event) {
        if ($('.modal-backdrop').length >= 1) {
            $('.modal-backdrop').removeClass('show');
        }
    });

    $(document).on('shown.bs.modal', '.modal', function (event) {
        $('.modal-backdrop:last').addClass('show');
    });

    $(document).on('hide.bs.modal', '.modal', function (event) {
        let len = $('.modal-backdrop').length;
        $('.modal-backdrop').slice(len - 2).addClass('show');
    });

}

$('#headerProfilePic').on("error", function (event) {

    $('#headerProfilePic').attr('src', '/Assets/Images/default_profile.png');

});

$('#sidebarProfilePicture').on("error", function (event) {

    $('#sidebarProfilePicture').attr('src', '/Assets/Images/default_profile.png');

});

function overrideBootstrapFileInput() {

    //Override file input label text
    $('.custom-file-input').on('change', function (e) {
        if (e.target.files.length != 0) {
            var fileName = e.target.files[0].name;
            $(this).next('.custom-file-label').addClass("selected").html(fileName).val(fileName);
        } else {
            $(this).next('.custom-file-label').addClass("selected").html("Choose file").val("");
        }
    });

}

function checkboxUI() {
    $(".kt-checkbox > input[type='checkbox']").change(e => {

        let isChecked = $(e.target).prop('checked');
        if (isChecked) {

            if ($(e.target).parent().hasClass('kt-checkbox--brand')) {
                $(e.target).parent().attr('data-brand', true);
            }

            $(e.target).parent().addClass("kt-checkbox--brand kt-checkbox--solid");
        } else {
            if ($(e.target).parent().attr('data-brand')) {
                $(e.target).parent().removeClass("kt-checkbox--solid");
                return;
            }
            $(e.target).parent().removeClass("kt-checkbox--brand kt-checkbox--solid");
        }
    });
}


function radioUI() {
    $(".sp-form .kt-radio > input[type='radio']").change(e => {
        $('input[type=radio][name=' + $(e.target).attr('name') + ']').parent().removeClass("k-radio--brand k-radio--solid");
        $(e.target).parent().addClass ("kt-radio--brand kt-radio--solid");
    });
}

function ScrollContentBody() {

    const contentBody = $('.content-body');

    const initScrollContent = function () {

        contentBody.attr('data-scroll', true);
        contentBody.attr('data-mobile-height', contentBody.innerHeight());

        KTApp.init();

    };

    $('#headerTabButtons').find('a.nav-link').click(() => {
        contentBody.scrollTop(0);
    });

    initScrollContent();

    KTUtil.addResizeHandler(function () {
        initScrollContent();
    });
}

function MobileAsideToggler() {
    $('#btnMobileAsideToggler').click(e => {
        $("#kt_aside_toggler").click();
    });
}

jQuery(document).ready(function () {
    checkboxUI();
    radioUI();
    ScrollContentBody();
    MobileAsideToggler();
    ModalStacking();
});