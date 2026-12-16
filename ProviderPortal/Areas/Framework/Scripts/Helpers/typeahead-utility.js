function initiateTypeAhead(params) {

    //initiateTypeAhead(
    //    {
    //        container: $('.filterContainer'),
    //        textfield: $('#txtField'),
    //        clearbutton: $('#btnClear'),
    //        bloodhound: bloodAccounts,
    //        disableonselect: false,
    //        minlength: 4, // if not provided default is 4
    //        onselect: function(e, data){},
    //        onclear: function(){},
    //        onclearvalidation: function(){}, //must return a Promise object
    //        dynamicqueryfields: function(query){}, // must return an object. See update-consumption.js quicksearchDoctors for sample
    //        name:'application',
    //        displaykey:'companyname',
    //        changeinputdisplay(data){}, // returns string value to change display value. See insert-diagnosis.js quicksearchICD for sample
    //        // Itemtemplate can be a function or string. If string is provided please add template to typeahedTemplates (see below)
    //        itemtemplate: function (data) {
    //                          return `<div data-index="${data.i}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">
    //                                <input id="hiddenCompcode" type="hidden" value="${data.compcode}">
    //                                <h6 class="mb-0 mr-4 py-2">${data.companyname}</h6>
    //                                <small class="pt-1 text-muted" style="width: 80%;">${data.contractno}</small>
    //                            </div>`},
    //    }
    //);

    const taTemplates = {
        pending(query) {
            return `<div class="align-middle p-3">
                        <span class="pr-2"> Searching for <b>"${query.query}"</b></span>
                        <span class="kt-spinner kt-spinner--sm kt-spinner--warning"></span>
                    </div>`;
        },
        notFound: `<div class="p-3">No match was found.</div>`
    }

    const RESULT_LIMIT = 10;

    let itemWasSelected = false, itemSelected = null;

    //VALIDATION OF PARAMS
    if (typeof params.bloodhound != "function") {
        toastrError('Bloodhound is not type of function');
        return;
    }

    //if (typeof params.itemtemplate != "string") {
    //    toastrError('Item Template is not type of string');
    //    return;
    //}
    params.bloodhound = params.bloodhound(params.textfield, RESULT_LIMIT, params.dynamicqueryfields);

    params.textfield.typeahead({
        hint: true,
        highlight: true,
        minLength: params.minlength !== undefined ? params.minlength : 3,
        classNames: {
            menu: `ta-menu ta-menu-${params.name}`
        },
    },
        {
            name: params.name,
            displayKey: params.displaykey,
            source: params.bloodhound,
            limit: RESULT_LIMIT,
            templates: {
                suggestion: function (data) {
                    if (typeof params.itemtemplate == "function") {
                        return params.itemtemplate(data);
                    }
                    else if (typeof params.itemtemplate == "string") {
                        return typeahedTemplates(params.itemtemplate, data, params.enablepopover);
                    }
                },
                pending: taTemplates.pending,
                notFound: taTemplates.notFound
            }
        })
        .on('typeahead:select', function (e, data) {


            itemWasSelected = true;
            itemSelected = data;

            if (typeof params.onselect == "function") {
                e.preventDefault();

                let clearEvent = function () {
                    setTimeout(onClearEvent, 350);
                }

                params.onselect(e, data, params.clearbutton, params.textfield, clearEvent);
            }

            if (params.clearbutton != undefined && params.disableonselect) {
                params.clearbutton.removeClass('d-none');
            }

            if (params.disableonselect) {
                params.textfield
                    .attr('disabled', true);
            }

        })
        .on('typeahead:asyncrequest', function () {
            //Removes Show more button
            let taMoreResults = params.container.find('.ta-moreresults');
            taMoreResults.remove();

            //if (typeof params.onclear == "function")
            //    params.onclear(params.clearbutton, params.textfield);                

            ////vic's version
            //params.container.find(`.moreResults-${params.name}`).remove();
        })
        .on('typeahead:render', function (e, data) {
            let focusIndex = 0;
            let meta = params.textfield.prop('resultMeta');

            if (!data) return;

            if (meta) {

                let dataShowingLength = function (meta) {
                    let page = meta.page;
                    let length = 0;
                    if (page >= 1) {
                        focusIndex = page * 10 - 9;
                        length = data.length + ((page - 1) * RESULT_LIMIT);
                    }

                    return length;
                }

                params.container.find(`.ta-menu-${params.name}`)
                    .append(`<div class="ta-moreresults d-flex flex-row justify-content-between p-2 align-items-center">
                                    <small class="text-muted">Showing ${dataShowingLength(meta)} out of ${meta.total_count}</small>                               
                                </div>`);


                //Removes Loading
                let taLoadingAppend = params.container.find('.ta-loading-append');
                taLoadingAppend.remove();

                //params.container.find(`.tt-dataset-${params.name} div:nth-child(${focusIndex})`).addClass('tt-cursor');
                //params.container.find(`.tt-dataset-${params.name}`).scrollTop(params.container.find(`.tt-dataset-${params.name} div:nth-child(${focusIndex})`));

                if (meta.total_count > RESULT_LIMIT && meta.total_count > dataShowingLength(meta)) {

                    params.container.find('.ta-moreresults')
                        .append(`<button type="button" class="btn btn-primary badge btn-moreresults" title="Show More Results">
                                        Show More
                                    </button>`);

                    params.container.find('.btn-moreresults').off('click').on('click', e => {
                        AppendMoreResults(e, params);
                    });
                }

            }

            if (params.enablepopover) {
                $(`.ta-menu-${params.name} .ta-suggestion-item [data-toggle="popover"]`).popover();

                switch (params.name) {
                    case 'members':
                        utilPopOverDetails("MEMBER", {
                            selector: $(`.ta-menu-${params.name} .ta-suggestion-item [data-toggle="popover"]`),
                            getData(e) {
                                for (let i = 0; i < data.length; i++) {
                                    if (data[i].membercode === parseInt($(e.currentTarget).attr('data-key'))) {
                                        return data[i];
                                        break;
                                    }
                                }
                            },
                            popOverAppendTitle(data) {
                                return data.membername
                            },
                            ajaxParam(data) {
                                return {
                                    membercode: data.membercode
                                }
                            },
                            attrViewMore(profileData) {
                                return `data-membercode="${profileData.membercode}" data-toggle="modal" data-target="#memberInformationModal"`;
                            },
                            onShownEvents(elPopover, data) {
                                params.textfield.typeahead('open');
                            }
                        });
                        break;
                    case 'doctorsearch':
                        utilPopOverDetails("DOCTOR", {
                            selector: $(`.ta-menu-${params.name} .ta-suggestion-item [data-toggle="popover"]`),
                            getData(e) {
                                for (let i = 0; i < data.length; i++) {
                                    if (data[i].doctorcode === parseInt($(e.currentTarget).attr('data-key'))) {
                                        return data[i];
                                        break;
                                    }
                                }
                            },
                            customPopOverTitle(data) {
                                return data.doctorname;
                            },
                            ajaxParam(data) {
                                return {
                                    doctorcode: data.doctorcode
                                }
                            },
                            viewMore: function (data) {
                                return `<button type="button" class='w-100 py-1 btn btn-primary text-center mt-2 view-more' href="#" data-toggle="modal" data-target="#doctorDetailsModal" data-loadview="0" data-doctorcode="${data.doctorcode}">View More</button>`;
                            }
                        });
                        break;
                    case 'accounts':
                        utilPopOverDetails("CORPORATE", {
                            selector: $(`.ta-menu-${params.name} .ta-suggestion-item [data-toggle="popover"]`),
                            getData(e) {
                                for (let i = 0; i < data.length; i++) {
                                    if (data[i].compcode === parseInt($(e.currentTarget).attr('data-key'))) {
                                        return data[i];
                                        break;
                                    }
                                }
                            },
                            popOverAppendTitle(data) {
                                return data.companyname
                            },
                            ajaxParam(data) {
                                return {
                                    compcode: data.compcode
                                }
                            },
                            attrViewMore(profileData) {
                                return `data-companyname="${profileData.companyname}" data-compcode="${profileData.compcode}" data-toggle="modal" data-target="#accountProfileModal"`;
                            }
                        });
                        break;

                }
            }

            $('.btnpopover').on('click', function (e) {
                e.stopImmediatePropagation();
            });

            function AppendMoreResults(e, params) {
                params.textfield.typeahead('appendResult');
                params.container.find(`.ta-menu-${params.name}`)
                    .append(`<div class="ta-loading-append w-100 text-center p-2">
                                   <div class="spinner-border spinner-border-sm text-warning" role="status"> <span class="sr-only"></span> </div>                           
                                </div>`);
            }

            return;
        })
        .on('typeahead:close', function () {

            if (itemWasSelected && typeof params.changeinputdisplay == "function") {
                let customVal = params.changeinputdisplay(itemSelected);
                params.textfield.val(customVal);
            }

            itemWasSelected = false;

            params.textfield.prop("resultMeta", null);

        })

    if (params.clearbutton != undefined) {
        params.clearbutton.on('keydown', function (e) {
            if (e.which == 13) {
                onClearEvent();
            }
        });

        params.clearbutton.on('click', function (e) {
            e.stopImmediatePropagation();
            onClearEvent();
        });
    }

    //if (params.onchange == 'function') {
    //    params.textfield.change(function () {
    //        params.onchange(params.textfield);
    //    });
    //}

    //ADD name attribute to Input created by typeahead
    params.textfield.prev()
        .attr('name', `typeahead-${params.name}`);

    //function for clear
    async function onClearEvent() {

        if (typeof params.onclearvalidation == "function") {
            if (await params.onclearvalidation()) {
                proceedToClear();
            }
        }
        else {
            proceedToClear();
        }

        function proceedToClear() {
            params.textfield.val('');
            params.textfield.typeahead('changeQuery', '');
            params.textfield.prop("resultMeta", null);

            params.bloodhound.clearRemoteCache();
            params.bloodhound.clear();

            if (typeof params.onclear == "function") {
                params.onclear(params.clearbutton, params.textfield);
            }

            params.clearbutton.addClass('d-none');

            params.textfield
                .removeAttr('disabled');

            params.textfield.trigger('focus');
        }

    }

    //custom events 
    params.textfield.on('typeahead:disabled', (e, args) => {
        let _val = "", isResetVisible = true;
        if (args.value) {
            _val = args.value
        }

        if (args.hasOwnProperty('isresetvisible')) {
            isResetVisible = args.isresetvisible;
        }

        params.textfield.typeahead('changeQuery', _val);
        params.textfield
            .attr('disabled', true);

        if (isResetVisible) {
            params.clearbutton.removeClass('d-none');
        }
        else {
            params.clearbutton.addClass('d-none');
        }

    });

    params.textfield.on('typeahead:enabled', (e, args) => {
        let _val = !args ? "" : args.value ? args.value : "";
        params.textfield.typeahead('changeQuery', _val);
        params.textfield
            .removeAttr('disabled');
        params.clearbutton.addClass('d-none');

        if (_val == "") {
            params.textfield.focus();
        }

    });

    params.textfield.on('typeahead:clear', (e, args) => {

        //if (args.disabled) {
        //    params.textfield.trigger('typeahead:disabled', { value: "", isresetvisible: args.isresetvisible });
        //} else {
        //    params.textfield.trigger('typeahead:enabled', { value: "" });
        //}
        onClearEvent();
    });
    //function for view details hotkey
    TypeAheadHotkey(params.textfield);
}

let typeaheadPopoverdetails = {
    selectedmemberdetails: {}
};

let typeaheadPopgetDetails = {
    members: async function (membercode, item) {
        await $.getJSON(
            urlSetter.replace('Action', 'member-profile').replace('Controller', 'members').replace('Area', 'corporategroupaccounts'),
            { membercode: membercode },
            function (result) {
                if (result.data) {
                    typeaheadPopoverdetails.selectedmemberdetails = (result.data);

                    item.attr('data-content', popoverMemberDetails(typeaheadPopoverdetails.selectedmemberdetails));
                    $('.popover-body').html(popoverMemberDetails(typeaheadPopoverdetails.selectedmemberdetails));
                    $(window).scroll();
                    popOverUpdate();
                    function popoverMemberDetails(e) {
                        return popDetails(
                            {
                                "Member Code": e.membercode,
                                "Member Type": convertDateMMDDYYYY(e.membertype),
                                "Effectivity": convertDateMMDDYYYY(e.effectivity),
                                "Expiry": convertDateMMDDYYYY(e.expiry),
                                "Billing Class": e.billingschedulename,
                                "Claim Class": e.levelcode + ' - ' + e.levelname,
                                "Employee No.": e.employeeno,
                                "Card Number": e.cardnumber,
                                "Occupation": e.occupation,
                                "Philhealth No.": e.employeeno,
                                "SSS No.": e.sssno,
                                "TAX ID No.": e.tinno,
                                "Home Phone No.": e.telephone,
                                "Mobile No.": e.mobileno,
                                "Office Phone No.": e.officephone,
                                "FAX No.": e.officefax,
                                "Email Address": e.emailaddress,
                            },
                            {
                                //"Entitled for Admin Fee and has Revolving Fund": false
                            }) + "<a class='dropdown-item btn-primary text-center mt-3' href='#' data-membercategory='" + e.membercategory + "' data-compcode='" + e.compcode + "' data-membercode='" + e.membercode + "' data-membername='" + e.membername + "' data-classorder='" + e.classorder + "' data-toggle='modal' data-target='#memberInformationModal'>View More</a>"
                    }
                }
            }
        ).always(function () {

        });

    },
};

const typeahedTemplates = function (str, data, haspopover) {

    let templates = {
        members: function (_data) {

            let status = e => {
                switch (data.statusname) {
                    case 'ACTIVE':
                        return '<span class="badge badge-success text-white">' + data.statusname + '</span>';
                    case 'INACTIVE':
                        return '<span class="badge badge-danger text-white">' + data.statusname + '</span>';
                    case 'ON-HOLD':
                        return '<span class="badge badge-danger text-white">' + data.statusname + '</span>';
                    case 'TERMINATED':
                        return '<span class="badge badge-danger text-white">' + data.statusname + '</span>';
                    case 'LAPSED':
                        return '<span class="badge badge-danger text-white">' + data.statusname + '</span>';
                    case 'PENDING NEW':
                        return '<span class="badge badge-warning text-white">' + data.statusname + '</span>';
                    case 'PENDING RENEWAL':
                        return '<span class="badge badge-warning text-white">' + data.statusname + '</span>';
                    case 'SUSPENDED':
                        return '<span class="badge badge-warning text-white">' + data.statusname + '</span>';
                    case 'FLOATERS':
                        return '<span class="badge badge-warning text-white">' + data.statusname + '</span>';
                    case 'DECEASED':
                        return '<span>' + data.statusintial + '</span>';
                }
            }

            if (haspopover) {
                return `<div data-key="${data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">
                            <h6 class="mb-0 mr-4 py-2">
                                ${data.membername.toUpperCase()} (${data.memberno}) - ${status()}
                                <button class="btn btn-sm btn-primary text-white pull-right btnpopover py-1 px-1 view-popover-details" data-key="${data.pk}" data-container="body" data-trigger="click" data-toggle="popover" rel="popover" data-html="true" data-content="<div></div>" style="">View </button>
                            </h6>
                        <small class="pt-1 text-muted" style="width: 80%;">${data.companyname.toUpperCase()}</small>
                    </div>`;
            } else {
                return `<div data-key="${data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">
                            <h6 class="mb-0 mr-4 py-2">
                                ${data.membername.toUpperCase()} 
                                <span class="pull-right">${status()}</span>
                            </h6>
                        <small class="pt-1 text-muted" style="width: 80%;">${data.companyname.toUpperCase()}</small>
                    </div>`;
            }
        },
        doctorsearch: function (_data) {


            if (haspopover) {
                return `<div data-key="${_data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">            
                            <div class="d-flex flex-row justify-content-between align-items-center">
                                <h6 class="mb-0 py-2">${dataNullOrEmpty(_data.doctorname).toUpperCase()}}</h6>
                                <div>
                                    <button type="button" class="btn btn-sm btn-primary text-white pull-right btnpopover py-1 px-1 view-popover-details" data-key="${data.pk}" data-container="body" data-trigger="click" data-toggle="popover" rel="popover" data-html="true" data-content="<div></div>">View</button>
                                </div>
                            </div>
                            <small class="pt-1 text-muted">${dataNullOrEmpty(_data.specialization)}</small>
                        </div>`;
            } else {
                return `<div data-key="${_data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">            
                            <div class="d-flex flex-row justify-content-between align-items-center">
                                <h6 class="mb-0 py-2">${dataNullOrEmpty(_data.doctorname).toUpperCase()}</h6>
                            </div>
                            <small class="pt-1 text-muted">${dataNullOrEmpty(_data.specialization)}</small>
                        </div>`;
            }
        },
        commoncptsearch: function (_data) {
            return `<div data-key="${_data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">            
                            <h6 class="mb-0 mr-4 py-2">${_data.commonname}</h6>
                            <small kt-font-bolder flex-fill text-right">${_data.abbreviation}</small>
                        </div>`;
        },
        accounts: function (_data) {
            if (haspopover) {
                return `<div data-key="${data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">
                            <h6 class="mb-0 mr-4 py-2">
                                ${data.companyname.toUpperCase()}}
                                <button class="btn btn-sm btn-primary text-white pull-right btnpopover py-1 px-1 view-popover-details" data-key="${data.pk}" data-container="body" data-trigger="click" data-toggle="popover" rel="popover" data-html="true" data-content="<div></div>" style="">View </button>
                            </h6>
                        <small class="pt-1 text-muted" style="width: 80%;">${data.contractno.toUpperCase()}</small>
                    </div>`;
            } else {
                return `<div data-key="${data.pk}" class="ta-suggestion-item list-group-item flex-column align-items-start p-1">
                            <h6 class="mb-0 mr-4 py-2">
                                ${data.companyname.toUpperCase()}
                            </h6>
                        <small class="pt-1 text-muted" style="width: 80%;">${data.contractno.toUpperCase()}</small>
                    </div>`;
            }
        },
    }

    if (templates.hasOwnProperty(str)) {
        return templates[str](data);
    }
    else {
        debugError("typeahedTemplates does not contain a template for: " + str);
        return "";
    }

}

function TypeAheadHotkey(_textfield) {
    _textfield.on('keydown', function (e) {
        let elFocused = $(e.currentTarget.activeElement);
        let keycode = e.which;
        if (elFocused.hasClass('tt-input')) {
            try {
                switch (keycode) {
                    //Enter
                    case 13:
                        e.preventDefault();
                    //F3
                    case 114:
                        e.preventDefault();
                        e.stopImmediatePropagation();
                        let selectedrow = $('.tt-cursor');
                        if (selectedrow !== undefined) {
                            let popovericon = selectedrow.find('[data-toggle="popover"]');
                            let popover = $('.popover');

                            if (popover.length > 0) {
                                if (popover.find('.popover-body').html !== 'loading') {
                                    popovericon.trigger('click');
                                    selectedrow.trigger('mouseenter');
                                }

                            }
                            else {
                                popovericon.trigger('click');
                            }
                        }
                        break;
                    default:
                        $(document).click();

                        break;
                }
            } catch (e) {
                console.log(e);
            }
        }
    });
}