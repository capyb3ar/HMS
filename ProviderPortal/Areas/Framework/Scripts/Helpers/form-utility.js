function fillup_form(params) {

    //fillup_form({
    //    data: '{}',
    //    container: modal,
    //    disablefields: true,
    //    values: [{
    //        element: 'txtAccountInitials', //element id
    //        elementtpye: 'text', //elementtpye [text,dropdown,checkbox,radiobutton]
    //        data: 'lname', //datakey
    //        datatype: 'text', //data type [text,currency,number,date]
    //        callback: function(data){} //custom function for field
    //    }
    //    ]
    //});

    let data;

    //add option for function
    if (typeof params.data == "function") {
        data = params.data();
    } else {
        data = params.data;
    }

    let container = params.container;
    let values = params.values;
    let disablefields = params.disablefields;
    let placeholder = params.placeholder !== undefined && params.placeholder !== null ? params.placeholder : '';
    let withplaceholder = params.withplaceholder;

    for (let i = 0; i < values.length; i++) {
        let _element = container.find('#' + values[i].element);
        let _elementtype = values[i].elementtpye;
        let _data = values[i].data;
        let _datatype = values[i].datatype;
        let _callback = values[i].callback;


        if (_element !== undefined) {
            switch (_elementtype) {
                case 'label':
                    if (_data !== null) {

                        switch (_datatype) {
                            case 'currency':
                                _data = formatToCurrency(_data)
                                break;
                            case 'number':
                                _data = formatToNumber(_data)
                                break;
                            case 'date':
                                _data = convertDateMMDDYYYY(_data)
                                break;
                            default:
                                if (_data !== undefined && _data !== '' && _data !== null) {
                                    _data = _data;

                                } else {
                                    if (withplaceholder) {
                                        _data = placeholder;
                                    }
                                }

                                break;
                        }
                        _element.text(_data);

                        if (_callback !== undefined) {
                            values[i].callback(_data, _element);
                        }
                    } else {

                    }
                    break;
                case 'text':
                    if (_data !== null) {
                        switch (_datatype) {
                            case 'currency':
                                _data = formatToCurrency(_data)
                                break;
                            case 'number':
                                _data = formatToNumber(_data)
                                break;
                            case 'date':
                                _data = convertDateMMDDYYYY(_data)
                                break;
                            default:
                                _data = _data;
                                break;
                        }
                        _element.val(_data);

                        if (disablefields) {
                            _element.prop('readonly', true);
                        }

                        if (_callback !== undefined) {
                            values[i].callback(_data, _element);
                        }
                    }
                    break;
                case 'dropdown':
                    if (_data !== null) {
                        switch (_datatype) {
                            case 'text':
                                $(_element).selectpicker('val', _data.toUpperCase());
                                break;
                            case 'number':
                                $(_element).selectpicker('val', _data);
                                break;

                            default:

                                break;
                        }
                    }
                    break;
                case 'checkbox':
                    if (_data !== null) {

                        _element.prop('checked', _data);

                    }
                    break;
                case 'radiobutton':
                    if (_data !== null) {





                    }
                    break;
                default:
                    if (_data !== null) {
                        switch (_datatype) {
                            case 'currency':
                                _data = formatToCurrency(_data)
                                break;
                            case 'number':
                                _data = formatToNumber(_data)
                                break;
                            case 'date':
                                _data = convertDateMMDDYYYY(_data)
                                break;
                            default:
                                _data = _data;
                                break;
                        }
                        _element.val(_data);
                        _element.prop('readonly', true);
                    }
                    break;
            }
        } else {
            console.log('element not found');
        }
    }
}