//TODO: turn into OOP style

$.fn.ListGroup = function (_params) {
    let objCombinedParams = {};
    let obj = null;

    //Default Parameters
    let objDefaultParams = {
        localData: [],
        ajax: false,
        //ajax: {
        //    type: "",
        //    url: "",
        //    params: "",
        //    map: function(res) {},
        //},
        onClickRow: false,
        onCheckboxChange: false,
        checkEvent: false,
        afterDraw: false,
        listData: {
            text: "", // Key Value of title text
            attributes: [], // array list of data-attributes to be attached to row ----> data-*keyname*
            hasCheckbox: false,
            emptyText: null,
            beforeTemplate: null,
            afterTemplate: null
            //beforeTemplate(row, data) { },
            //afterTemplate(row, data) {

            //}
        }
    }
    
    //check if $(this) element is invalid
    if ($(this).length == 0) {
        throw new Error("Invalid element given");
        return;
    } else {
        obj = $(this)[0];
    }

    if (obj.nodeName != "UL") {
        console.log(obj.nodeName);
        throw new Error('Element given is not unordered list');
        return;
    }

    //Check Parameter
    if (typeof _params != "object") {
        throw new Error('Parameter given is not an object');
        return;
    }


    //Loading...
    if (blockUi) {
        blockUi(obj, "Loading...");
    }

    //loop through and combine default and given params
    for (let i in objDefaultParams) {
        if (_params.hasOwnProperty(i)) {
            objCombinedParams[i] = _params[i];
        }
        else {
            objCombinedParams[i] = objDefaultParams[i];
        }
    }

    // EVENTS
    // On list Draw
    const listTemplate = function (index, text, hasCheckbox = false) {
        if (hasCheckbox) {

            return `<li data-index="${index}" class="list-group-item list-group-item-action" tabindex="1">
                                        <div class="row align-items-center">
                                            <div class="col-1">
                                                <label class="kt-checkbox kt-checkbox--single kt-checkbox--brand m-0"><input type="checkbox">&nbsp;<span></span></label>                                               
                                            </div>
                                            <div class="col-11">
                                                 ${text}                                               
                                            </div>
                                        </div>
                                    </li>`;
        } else {
            return `<li data-index="${index}" class="list-group-item list-group-item-action" tabindex="1">${text}</li>`;
        }

    }
    const emptyList = function (defaultText = "No records to show") {
        return `<li><p class="text-center m-0 py-3">${defaultText}</p></li>`
    }
    let Plugin = function (ulObj, _options) {
        this.listGroup = ulObj;
        this.getData = async function () {
            if (_options.ajax) {
                return await getAjax(_options.ajax.url, _options.ajax.type, _options.ajax.params, _options.ajax.map)
                //console.log('Coming very soon!');
            } else if (_options.localData.length != 0) {
                return _options.localData;
            } else {
                throw new Error('Data given is invalid');
                return false;
            }
        }
        this.drawTemplate = async function (listGroup, data) {
            if (_options.listData.text == "") {
                return false;
            }

            let objAttributes = _options.listData.attributes;

            try {
                listGroup.empty();

                $(listGroup).prop('listData', data);

                if (data.length < 1) {

                    if (_options.listData.emptyText && typeof _options.listData.emptyText == "string") {

                        listGroup.append(emptyList(_options.listData.emptyText));
                        return true;
                    }

                    listGroup.append(emptyList());
                    return true;
                }

                for (let i in data) {
                    //let listData = params.listData[i];
                    let hasCheckbox = _options.listData.hasCheckbox;
                    let _text = _options.listData.text;

                    //allows title formating
                    if (typeof _text == "function") {
                        _text = _text(data[i][_options.listData.text]);
                    } else {
                        _text = data[i][_options.listData.text];
                    }

                    let $ListItem = $(listTemplate(i, _text, hasCheckbox));

                    for (let i in objAttributes) {
                        $ListItem.attr('data-' + objAttributes[i], data[i]);
                    }

                    // Attach listData
                    $ListItem.prop('listData', data[i]);

                    

                    if (_options.listData.beforeTemplate && typeof _options.listData.beforeTemplate == "function") {
                        _options.listData.beforeTemplate($ListItem, data[i])
                    }

                    listGroup.append($ListItem);

                    if (_options.listData.afterTemplate && typeof _options.listData.afterTemplate == "function") {
                        _options.listData.afterTemplate($ListItem, data[i])
                    }

                    //Attach Events
                    if (_options.onClickRow && typeof _options.onClickRow == 'function') {
                        //TODO: needs a closure function for unique params
                        (function (rowData, rowEl) {
                            $ListItem.on('click', function () {
                                _options.onClickRow(rowData, rowEl);
                            });
                        })(data[i], $ListItem);
                    }


                    if (_options.onCheckboxChange && typeof _options.onCheckboxChange == 'function') {
                        //TODO: needs a closure function for unique params
                        (function (rowData, rowEl) {
                            $ListItem.find('input[type=checkbox]').on('change', function (e) {
                                _options.onCheckboxChange($(e.currentTarget), rowData, rowEl);
                            });
                        })(data[i], $ListItem);
                    }
                }

                listGroup.on('click', 'li', function (e) {
                    listGroup.find('li').removeClass('selected');
                    $(this).addClass('selected');
                });
                //Hotkeys
                listGroup.on('keydown', function (e) {
            
                    let elFocused = $(e.target);

                    switch (e.which) {
                        case 40:
                            e.preventDefault();
                            e.stopImmediatePropagation();
                            if (elFocused.next().is('li')) {
                                elFocused.next().trigger('focus').click();
                            }
                            break;
                        case 38:
                            e.preventDefault();
                            e.stopImmediatePropagation();
                            if (elFocused.prev().is('li')) {
                                elFocused.prev().trigger('focus').click();
                            }
                            break;
                    }
                
                });

                return true
            } catch (err) {
                throw err;
            }

        }
    };
    let objListGroup = new Plugin($(this), objCombinedParams);

    objListGroup.getData().then((arrData) => {
        objListGroup.drawTemplate(objListGroup.listGroup, arrData)
            .then(function () {
                if (objCombinedParams.afterDraw && typeof objCombinedParams.afterDraw == 'function') {
                    objCombinedParams.afterDraw();
                }
            });
    })
 

    function getAjax(_url, _type, _params, _map = null) {

        return new Promise(function (resolve, reject) {
            $.ajax({
                type: _type,
                url: _url,
                data: _params
            }).done(function (res, textStatus, xhr) {
                if (res.hasOwnProperty('data')) {
                    if (_map) {
                        resolve(_map(res));
                    } else {
                        resolve(res);
                    }
                } else {
                    ApiErrorException(res);
                    reject(res);
                }
            }).fail(function (res, textStatus, xhr) {
                ApiErrorException(res);
            }).always(function (res, textStatus, xhr) {
                //unBlockUi(obj);
            });
        }); 
    }


    $(this).prop('ListGroupInit', true);

    return this;
};
//<ul class="list-group list-group-selection list-hover-astra" id="systemComponent">
//</ul>

$.fn.ListGroupV2 = function (options) {
    if ($(this).length === 0) {
        console.log('No ListGroup element exist.');
        return;
    }

    // global variables
    let listGroup = this;

    console.log(listGroup);

    if (checkValidity(listGroup, options)) {
        initPlugin(listGroup, options);
    }
    else {
        return;
    }

    let Plugin = {
        attachEvents() {

        },
        template
    }


    function checkValidity(_obj, _options) {

        //check if $(this) element is invalid
        if ($(_obj).length == 0) {
            throw new Error("Invalid element given");
            return;
        } else {
            _obj = $(_obj)[0];
        }

        if (_obj.nodeName != "UL") {
            console.log(_obj.nodeName);
            throw new Error('Element given is not unordered list');
            return false;
        }

        //Check Parameter
        if (typeof _options != "object") {
            throw new Error('Parameter given is not an object');
            return false;
        }

        return true
    }
    function initPlugin(_listGroup, _options) {

        //Loading...
        if (blockUi) {
            blockUi(listGroup, "Loading...");
        }
    }





};