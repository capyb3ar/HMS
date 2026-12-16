let dt_layout = {
    theme: 'default',
    height: null,
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};
let dt_layout_s = {
    theme: 'default',
    class: 'table-s',
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};
let dt_layout_xs = {
    theme: 'default',
    class: 'table-xs',
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};
let dt_layout_xxs = {
    theme: 'default',
    class: 'table-xxs',
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};
let dt_layout_m = {
    theme: 'default',
    class: '',
    height: 300,
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};
let dt_layout_m_max = {
    theme: 'default',
    class: 'table-m-max',
    height: 300,
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};
let dt_layout_mm = {
    theme: 'default',
    class: '',
    height: 500,
    footer: false,
    scroll: true,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};

let dtOptions = {
    toolbar: {
        items: {
            pagination: {
                pageSizeSelect: [10, 20, 50]
            }
        }
    },
    layout: function (custom) {

        let _default = {

            theme: 'default',
            height: null,
            footer: false,
            scroll: true,
            spinner: {
                overlayColor: '#000000',
                opacity: 0,
                type: 'loader',
                state: 'brand',
                message: 'Loading...'
            }
        };

        if (custom) {
            for (let i in custom) {
                _default[i] = custom[i];
            }
        }
        return _default;
    },
    sortable: false
};
let dtNetOptions = {
    pageLength: 20,
    lengthMenu: [10, 20, 50],
    pagingType: 'full_numbers',
    language: {
        emptyTable: `No records found`,
        info: `Showing _START_ - _END_ of _TOTAL_`,
        infoFiltered: '',
        lengthMenu: '_MENU_',
        paginate: {
            first: `<span class="la la-angle-double-left"></span>`,
            last: `<span class="la la-angle-double-right"></span>`,
            next: `<span class="la la-angle-right"></span>`,
            previous: `<span class="la la-angle-left"></span>`
        }
    },
    deferLoading: 0,
    dom: `<'row'<'col-12't>>
        <'row'
            <'col-6'p>
            <'col-6 d-flex justify-content-end'li>
        >`,
    scrollY: '40vh',
    scrollX: true,
    scrollCollapse: true,
    serverSide: true,
    processing: false,
    searching: false,
    ordering: false
};
let dt_toolbar = {
    items: {
        pagination: {
            pageSizeSelect: [10, 20, 50]
        }
    }
};

let dt_column = {
    account: function () {
        //dt_column.account({
        //      field: 'companyname',
        //      title: 'Account Name<br/>Policy Number',
        //      width: 260,
        //      row: row,
        //});
        
        return {
            field: 'companyname',
            title: 'Account Name<br/>Policy Number',
            width: 260,
            template: function (row) {
                //return `\
                //<div class="k-user-card-v2 " style = "margin-top:3px; cursor: pointer;" >\
                //    <div class="k-user-card-v2__details">\
                //        <a href="#" class="k-user-card-v2__name" style="" data-toggle="dropdown">
                //            ${row.companyname !== undefined ? row.companyname : row.accountname}
                //        </a>
                //        <div class="custom dropdown-menu" style="z-index: 10000;">
                //            <a class="dropdown-item openAccount" href="#">View Account</a>
                //            <a class="dropdown-item openAccountMembers" href="#">View Account Members</a>
                //        </div>
                //        <span class="k-user-card-v2__email k-link">${row.contractno !== undefined ? row.contractno : row.policyno}</span>\
                //    </div>\
                //</div>`;
                return `\
                <div class="k-user-card-v2 " style = "margin-top:3px; cursor: pointer;" >\
                    <div class="k-user-card-v2__details">\
                        <a href="#" class="k-user-card-v2__name" style="">
                            ${row.companyname !== undefined ? row.companyname : row.accountname}
                        </a>
                        <span class="k-user-card-v2__email k-link">${row.contractno !== undefined ? row.contractno : row.policyno}</span>\
                    </div>\
                </div>`;
            }
        }
    },
    company: function () {
        //dt_column.account({
        //      field: 'companyname',
        //      title: 'Account Name<br/>Policy Number',
        //      width: 260,
        //      row: row,
        //});

        return {
            field: 'companyname',
            title: 'Account Name<br/>Policy Number',
            width: 260,
            template: function (row) {
                //return `\
                //<div class="k-user-card-v2 " style = "margin-top:3px; cursor: pointer;" >\
                //    <div class="k-user-card-v2__details">\
                //        <a href="#" class="k-user-card-v2__name" style="" data-toggle="dropdown">
                //            ${row.companyname}
                //        </a>
                //        <div class="custom dropdown-menu" style="z-index: 10000;">
                //            <a class="dropdown-item openAccount" href="#">View Account</a>
                //            <a class="dropdown-item openAccountMembers" href="#">View Account Members</a>
                //        </div>
                //        <span class="k-user-card-v2__email k-link">${row.contractno}</span>\
                //    </div>\
                //</div>`;
                return `\
                <div class="k-user-card-v2 " style = "margin-top:3px; cursor: pointer;" >\
                    <div class="k-user-card-v2__details">\
                        <a href="#" class="k-user-card-v2__name" style="">
                            ${row.companyname}
                        </a>
                        <span class="k-user-card-v2__email k-link">${row.contractno}</span>\
                    </div>\
                </div>`;
            }
        }
    }
}

let dt_rowtabindex = function (params) {
    //dt_rowtabindex({
    //    row:row,
    //    dropdowncells:[],
    //});

    $(params.row).find('td:not(.k-datatable__subtable)').attr('tabindex', '0');
    $(params.row).find('.k-datatable__cell:not(.k-datatable__subtable), td:not(.k-datatable__subtable)').on('focus', function (e) {
        $('tbody tr:not(.k-datatable__row-subtable)').removeClass('row-focused').attr('style', 'background-color: initial');

        if ($(this).parents(':eq(1)').hasClass('k-datatable__lock')) {
            $(this).parent(`tr`).addClass('row-focused').attr('style', 'background-color: var(--color-periwinkle-gray) !important');
            $(this).parents(':eq(1)').next('div.k-datatable__lock').find(`tr:nth-child(${$(this).parent().index() + 1})`).addClass('row-focused');
            $(this).parents(':eq(1)').prev('div.k-datatable__lock').find(`tr:nth-child(${$(this).parent().index() + 1})`).addClass('row-focused');
        } else {
            $(params.row).addClass('row-focused').attr('style', 'background-color: var(--color-periwinkle-gray) !important');
        }

        //if ($(this).)
    }).on('focusout', function (e) {
        $('tbody tr:not(.k-datatable__row-subtable)').removeClass('row-focused').attr('style', 'background-color: initial;');
    });

    if (params.dropdowncells !== undefined) {
        $.each(params.dropdowncells,function (e) {
            setDropdown($(this));
        });
    }

    function setDropdown(dp) {
        
        $(params.row).find('.dropdown-item').attr('tab-index', 0);
        
        dp.on("shown.bs.dropdown", function (event) {
            let el = $('.custom.dropdown-menu.show');
            el.find('a').first().trigger('focus');
            opendropdowns.push(dp);
        }).on("hidden.bs.dropdown", function (event) {
            dp.focus();
            opendropdowns.pop;
        });

        dp.find('a').on('mouseover', function (e) {
            $(this).trigger('focus');
        });
    }
}

let dt_function = {
    /**
    * @callback overrideCallback
    * @param {jQuery} row
    */

    /**
    * A datatable function for updating a specific column(s) in a row after data creation
    * @param {Object} params Object containing the options
    * @param {jQuery} params.row The jQuery row element
    * @param {String} params.url URL of the ledger's API call
    * @param {Object} params.urlParams Object containing the parameters to be sent with the url
    * @param {Object[]} params.columns Array of columns to update in the row
    * @param {String} params.columns[].dataField Field from API
    * @param {String} params.columns[].columnField 'data-field' data attribute in column
    * @param {String|Function} params.columns[].template
    * @param {overrideCallback} params.onOverride Callback to override default behavior of this function
    */
    updateRow: function (params) {
            //updateRow({
            //    row:$('row'),
            //    url: url,
            //    urlparams: {},
            //    columns: [{
            //        datafield: 'soacode', //field from API
            //        colfield: 'soacode', //data-field of column
            //        template:'soacode',
            //    },
            //{     datafield: 'soacode',
            //        colfield: 'soacode',
            //        template:function(data){},
            //    }],
            //    onrender: function () { }
            //    override: function () { }
            //});

            let data = null;
    let row = null;

    if (typeof params.override === "function") {
        params.override(params.row);
    }
    else {
        if (params.row.length) {
            row = params.row;
            //Check if url is undefined
            if (params.url !== undefined) {
                params.urlparams = params.urlparams !== undefined ? params.urlparams : {};

                $.getJSON(
                    params.url,
                    params.urlparams,
                    function (response) {
                        if (response.hasOwnProperty('data')) {
                            //If success update row
                            if (response.data.length === 0) {
                                data = response.data[0];

                                if (params.columns !== undefined) {
                                    $.each(params.columns, function (e) {
                                        let col = $(this);

                                        let updatecol = row.find('[data-field="' + col.colfield + '"] span');

                                        if (updatecol.length) {
                                            //if template is function
                                            if (typeof col.template != "function") {
                                                let _data = data.find(col.datafield);
                                                updatecol.html(col.template(_data));
                                            } else {
                                                let _data = data.find(col.datafield);
                                                updatecol.html(_data);
                                            }
                                        }
                                    });
                                }

                                if (typeof params.onrender != "function") {
                                    params.onrender(data);
                                }
                            } else {

                            }
                        } else {
                            // Something went wrong. Please try again.
                        }
                    }
                ).always(function () {
                    // If request is either rejected or accepted
                    // do something
                });
            }

        }
    }
    },
    /**
    * A datatable function for splitting/unsplitting columns on a table
    * @param {Object[]} columns Array of columns to split/unsplit from the table
    * @param {jQuery} toggleElement The jQuery toggle element to split/unsplit
    * @param {Number} lockedColumnsCount Number of columns to split/unsplit from first column
    * @returns {Object[]} The modified columns with either split/unsplit properties
    */
    splitUnsplitColumns: function (columns, toggleElement, lockedColumnsCount) {
        //ADD LOCKED COL PROPERTY
        if (toggleElement.is(':checked')) {
            for (let i = 0; i < lockedColumnsCount; i++) {
                Object.assign(columns[i], { locked: { left: 'xl' } });
            }
        }

        return columns;
    },
    /**
    * @callback reInitCallBack
    */

    /**
    * @callback redrawCallBack
    */

    /**
    * A datatable function for splitting/unsplitting columns on a table
    * @param {reInitCallBack} onSplitUnsplit Callback when splitting columns
    * @param {redrawCallBack} onResize Callback when window or sidebar resizes
    * @param {jQuery} toggleElement The jQuery toggle element to split/unsplit
    */
    splitUnsplitTableInit: function (onSplitUnsplit, onResize, toggleElement) {
        toggleElement.on('change', function () {
            if ($(this).is(':checked')) {
                $(this).parents('span.k-switch').addClass('k-switch--success').removeClass('k-switch--metal');
            } else {
                $(this).parents('span.k-switch').addClass('k-switch--metal').removeClass('k-switch--success');
            }

            onSplitUnsplit();
        });

        $(window).resize(function () {
            onResize();
        });

        KLayout.onAsideToggle(function () {
            onResize();
        });
    }  
}

function dt_layout_free(negative) {
    return {
        theme: 'default',
        class: '',
        footer: false,
        height: $(window).height() - negative,
        scroll: true,
        spinner: {
            overlayColor: '#000000',
            opacity: 0,
            type: 'loader',
            state: 'brand',
            message: 'Loading...'
        }
    };
}
function dt_layout_f(size) {
    return {
        theme: 'default',
        class: '',
        footer: false,
        height: size,
        scroll: true,
        spinner: {
            overlayColor: '#000000',
            opacity: 0,
            type: 'loader',
            state: 'brand',
            message: 'Loading...'
        }
    };
}

function dt_layout_free_no_spinner(negative) {
    return {
        theme: 'default',
        class: '',
        footer: false,
        height: $(window).height() - negative,
        scroll: true
    };
}

function responsiveTable(container, table, percent = 100) {
    let containerHeight = container.height();
    let tableBody = table.find('tbody');

    let newHeight = (percent / 100) * containerHeight;

    tableBody.css({ 'height': newHeight.toString() });
}

function yesOrNo(bool, textOnly = false) {

    if (bool === true) {
        if (textOnly) {
            return 'Yes';
        } else {
            return '<span class="badge badge-success text-white" style="font-size: 0.9rem; width: 40px;",>Yes</span>';
        }
    }
    else {
        if (textOnly) {
            return 'No';
        } else {
            return '<span class="badge badge-danger text-white" style="font-size: 0.9rem; width: 40px;">No</span>';
        }
    }
}

function yesOrNoReversed(bool, textOnly = false) {

    if (bool === true) {
        if (textOnly) {
            return 'Yes';
        } else {
            return '<span class="badge badge-danger text-white" style="font-size: 0.9rem; width: 31.5px;",>Yes</span>';
        }
    }
    else {
        if (textOnly) {
            return 'No';
        } else {
            return '<span class="badge badge-success text-white" style="font-size: 0.9rem; width: 31.5px;">No</span>';
        }
    }
}

function providerType(string) {
    if (string === "H") {
        return '<span class="badge badge-info text-white" title="' + 'Hospital' + '" data-toggle="tooltip" data-placement="top">' + string + '</span>';
    }
    else if (string === "C") {
        return '<span class="badge badge-tonys-pink text-white" title="' + 'Clinic' + '" data-toggle="tooltip" data-placement="top">' + string + '</span>';
    } else if (string === "B") {
        return '<span class="badge badge-moody-blue text-white" title="' + 'Billing Company' + '" data-toggle="tooltip" data-placement="top">' + string + '</span>';
    }
}

function claimServiceBadge(data) {

    data = data.toUpperCase();

    let template = function (color) {
        return '<span class="badge badge-' + color + ' text-white k-font-bold" style="width:100%;">' + data + '</span>';
    };

    if (data === "OP" || data === "OUT-PATIENT") {
        return template('toplogic');
    }
    else if (data === "IP" || data === "IP/OP" || data === "IN-PATIENT") {
        return template('danger');
    }
    else if (data === "") {
        return;
    }
    else {
        return template('deluge');
    }

}

function claimStatusBadge(data) {

    data = data.toUpperCase();

    let template = function (color) {
        return '<span class="badge badge-' + color + ' text-white k-font-bold" style="width:90px;">' + data + '</span>';
    };

    let redArray = ["RETURNED", "DISAPPROVED", "CANCELLED"];
    let blueArray = ["PENDING", "FOR PROCESSING", "PROCESSED", "AMENDED", "AMENDMENT FOR APPROVAL", "APPROVED AMENDMENT"];
    let greenArray = ["REQUEST FOR PAYMENT", "FOR RELEASE", "SETTLED"];

    if (redArray.includes(data)) {
        return template('danger');
    }
    else if (blueArray.includes(data)) {
        return template('info');
    }
    else if (greenArray.includes(data)) {

        if (data === "REQUEST FOR PAYMENT") {
            data = "FOR RFP";
        }
        return template('success');
    }
    else {
        return;
    }
}

let dt_height = function () {
    let h = window.innerHeight;
    return h * 0.5;
};

let dt_medlib_opt_layout = {
    theme: 'default',
    class: '',
    scroll: true,
    height: dt_height(),
    footer: false,
    spinner: {
        overlayColor: '#000000',
        opacity: 0,
        type: 'loader',
        state: 'brand',
        message: 'Loading...'
    }
};

function dtSubTable(e, container) {

    let parentWidth = $(e.parentRow).prop('offsetWidth');
    let paddingX = parseFloat($(e.subTable).css('padding-left').replace('px', ''))
        + parseFloat($(e.subTable).css('padding-right').replace('px', ''));

    let subTableWidth = parentWidth - paddingX;

    $(container).css('width', subTableWidth + 'px');

    return container

}

function setDatatableSelect(selectall, rowselect, listselected, key,rowcount,onrowselect,onrowdeselect) {
    selectall.on('change', function (e) {
        if ($(this).prop("checked") == true) {
            rowselect.each(function (i, obj) {
                $(this).prop("checked", true);

                if (typeof onrowselect == "function") {
                    onrowselect($(this));
                }
                else {
                    let _key = $(this).attr(key);
                    const index = listselected.indexOf(parseInt(_key));
                    if (index !== 0) {
                        listselected.push(parseInt(_key));
                    }
                }

            });
        }
        else {
            rowselect.each(function (i, obj) {
                $(this).prop("checked", false);
                if (typeof onrowselect == "function") {
                    onrowdeselect($(this));
                }
                else {
                    let _key = $(this).attr(key);
                    const index = listselected.indexOf(parseInt(_key));
                    if (index > -1) {
                        listselected.splice(index, 1);
                    }
                }
            });
        }
    });
    rowselect.on('change', function (e) {
        if ($(this).prop("checked") == true) {
            if (listselected.length == rowcount) {
                selectall.prop("checked", true);
            }
        }
        else if ($(this).prop("checked") == false) {
            if (listselected.length < rowcount) {
                selectall.prop("checked", false);
            }
        }
    });
}

let tableHeight = {
    ledger() {
        if (window.isMobile()) {
            return windowHeight(0.5);
        } else if (window.innerWidth >= 1399) {
            return windowHeight(0.64);
        }
        else if (window.innerWidth < 1398) {
            return windowHeight(0.61);
        }
    },
    dashboard() {
        if (window.isMobile()) {
            return windowHeight(0.6);
        } else {
            return windowHeight(0.4);
        }
    },
    maxModal() {

        if (KTUtil.isInResponsiveRange('tablet')) {
            return windowHeight(0.65);
        }

        else if (KTUtil.isInResponsiveRange('desktop')) {
            return windowHeight(0.7);
        }

        //if (window.innerHeight >= 900) {

        //}
        else {
            return windowHeight(0.6);
        }


    }
};

function addMetaObject(response = {}) {
    response.meta = {
        page: 0,
        pages: 0,
        perpage: 0,
        total: 0,
    };

    response.meta.page = response.paging.page;
    response.meta.pages = response.paging.page_count;
    response.meta.perpage = response.paging.per_page_count;
    response.meta.total = response.paging.total_count;

    return response;
}

/* DATATABLE HELPERS */
function KTDatatableUtils(params) {

    //let params = {
    //    KTDatatable: null,
    //    querySource: null, //function that returns object
    //    dtInit: null // function
    //}


    /*TODO: add checking if querySource is null
     * */
    const dt = params.KTDatatable;
    const init = params.dtInit;
    const querySource = params.querySource || defaultQuerySource;

    function defaultQuerySource() {
        return {};
    };

    //attach default events
    dt.on('kt-datatable--on-layout-rendered', e => {
        unBlockUi(dt.table);
        dt.isInit = true;
        dt.setDataSourceQuery({
            ...querySource(),
            searchFilter: false
        })
    });

    function destroyDatatable() {
        dt.destroy();
    }

    function reloadDatatable() {
        dt.reload();
    }

    function redrawDatatable() {
        dt.redraw();
    }

    function filterDatatable(_customQuery) {
        blockUi(dt.table, "Loading ...");
        let query = querySource();
        if (_customQuery) {
            Object.assign(query, _customQuery)
        }
        dt.setDataSourceQuery(query);
        dt.reload();
    }

    function resetQueryFields(_queryContainer) {
        dt.isInit = false;
        _queryContainer.find('input[type=text]').val("");
        _queryContainer.find('input[type=hidden]').val("0");
        _queryContainer.find('select.bootstrap-select').each(function (i, el) {
            $(el).selectpicker('val', $(el).find('option:first').val());
        });
        dt.isInit = true;
    }

    function resetDatatable(_queryContainer) {
        blockUi(dt.table, "Loading ...");
        resetQueryFields(_queryContainer);
        dt.reload
    }

    function filterEvents(_queryContainer) {
        _queryContainer.find('input:not(.text-quicksearch)').on('keydown', e => {
            if (e.which == 13) {
                searchFilter();
            }
        });

        _queryContainer.find('.btn-search').click(e => {
            searchFilter();
        })

        _queryContainer.find('select').on('change', e => {
            searchFilter();
        })

        function searchFilter() {
            filterDatatable({
                searchFilter: true
            });
        }
    }

    let utils = {
        destroy: destroyDatatable,
        reload: reloadDatatable,
        redraw: redrawDatatable,
        filter: filterDatatable,
        resetQueryFields: resetQueryFields,
        resetDatatable: resetDatatable,
        initFilterEvents: filterEvents,
        addMetaObject: addMetaObject,
        isInit() {
            return dt.isInit;
        },
        init: init
    }

    return utils
}