"use strict";

const PanelFeatures = function () {

    const QuickPanel = $('#quickPanel')[0];
    const tabToDoList = $('#quickPanel #tabToDoList #toDoListContainer')[0];
    const tabJournal = $('#quickPanel #tabJournal')[0];

    let getContentHeight = function (panel) {
        var height;
        var nav = KTUtil.find(panel, '.kt-offcanvas-panel__nav');
        var content = KTUtil.find(panel, '.kt-offcanvas-panel__body');

        height = parseInt(KTUtil.getViewPort().height) -
            parseInt(KTUtil.actualHeight(nav)) -
            parseInt(KTUtil.css(nav, 'margin-bottom')) -
            (2 * parseInt(KTUtil.css(nav, 'padding-top'))) -
            10;

        return height;
    }    

    const InitQuickPanel = function () {

        // init Off Canvas
        const OffcanvasQuickPanel = new KTOffcanvas(QuickPanel, {
            overlay: true,
            baseClass: 'kt-offcanvas-panel',
            closeBy: 'quickPanel_closeBtn',
            toggleBy: 'btnQuickPanel'
        }); 

        //init Scroll Plugin Todo
        KTUtil.scrollInit(tabToDoList, {
            disableForMobile: true,
            resetHeightOnDestroy: true,
            handleWindowResize: true,
            height: function () {
                return getContentHeight(QuickPanel) - 20;
            }
        });

        //init Scroll Plugin Journal
        KTUtil.scrollInit(tabJournal, {
            disableForMobile: true,
            resetHeightOnDestroy: true,
            handleWindowResize: true,
            height: function () {
                return getContentHeight(QuickPanel);
            }
        });

    }

    const PanelToggler = function () {
        $('#quickPanelToolbar').find('.quick-panel-item').click(e => {

            let _tab = $(e.currentTarget).attr('data-tab');

            $(QuickPanel).find('[data-tab="' + _tab + '"]').click();


            $('#btnQuickPanel').click();
        })
    }

    const UpdatePanelScroll = function () {
        $(QuickPanel).find('a[data-toggle="tab"]').on('shown.bs.tab', function (e) {
            KTUtil.scrollUpdate(tabToDoList);
            KTUtil.scrollUpdate(tabJournal);
        });
    }

    return {
        init() {
            InitQuickPanel();
            PanelToggler();
            UpdatePanelScroll();
        }
    }

}();

jQuery(document).ready(function () {
    PanelFeatures.init();
});