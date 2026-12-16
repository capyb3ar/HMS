const bHound = {
    members: function ($inputField, intResultLimit) {
        let prevQuery;

        return new Bloodhound({
            datumTokenizer: Bloodhound.tokenizers.obj.whitespace('members'),
            queryTokenizer: Bloodhound.tokenizers.whitespace,
            transform: function (res) {
                if (res.hasOwnProperty('data')) {
                    return res.data;
                }
                else {
                    ApiErrorException(res);
                    return [];
                }
            },
            remote: {
                url: urlSetter.replace('Action', 'search-members').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                prepare: function (query, settings) {
                    let fields = {
                        membername: query.toUpperCase(),
                        pageNo: 1,
                        resultsDesired: intResultLimit
                    }

                    if ($inputField.prop('resultMeta') && prevQuery.toUpperCase() === query.toUpperCase()) {
                        let meta = $inputField.prop('resultMeta');

                        fields.pageNo = meta.page + 1;

                    }

                    prevQuery = query;

                    settings.url += "?" + objToUrlParam(fields);
                    return settings;
                },
                transform: function (res) {
                    if (res.hasOwnProperty('data')) {

                        $inputField.prop('resultMeta', res.paging);
                        return res.data ? res.data : [];
                    }
                    else {
                        ApiErrorException(res);
                        return [];
                    }
                }
            },
        });
    },
    doctors: function ($inputField, intResultLimit) {
        let prevQuery;

        return new Bloodhound({
            datumTokenizer: Bloodhound.tokenizers.obj.whitespace,
            queryTokenizer: Bloodhound.tokenizers.whitespace,
            transform: function (res) {
                if (res.hasOwnProperty('data')) {
                    return res.data;
                }
                else {
                    ApiErrorException(res);
                    return [];
                }
            },
            remote: {
                url: urlSetter.replace('Action', 'search-doctors').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                prepare: function (query, settings) {
                    let fields = {
                        doctorname: query.toUpperCase(),
                        pageNo: 1,
                        resultsDesired: 5
                    }

                    if ($inputField.prop('resultMeta') && prevQuery.toUpperCase() === query.toUpperCase()) {
                        let meta = $inputField.prop('resultMeta');

                        fields.pageNo = meta.page + 1;

                    }

                    prevQuery = query;

                    settings.url += "?" + objToUrlParam(fields);
                    return settings;
                },
                transform: function (res) {
                    if (res.hasOwnProperty('data')) {

                        $inputField.prop('resultMeta', res.paging);
                        return res.data ? res.data : [];
                    }
                    else {
                        ApiErrorException(res);
                        return [];
                    }
                }
            },
        });
    },
    cpt: function ($inputField, intResultLimit) {
        let prevQuery;

        return new Bloodhound({
            datumTokenizer: Bloodhound.tokenizers.obj.whitespace,
            queryTokenizer: Bloodhound.tokenizers.whitespace,
            transform: function (res) {
                if (res.hasOwnProperty('data')) {
                    return res.data;
                }
                else {
                    ApiErrorException(res);
                    return [];
                }
            },
            remote: {
                url: urlSetter.replace('Action', 'search-procedures').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                prepare: function (query, settings) {
                    let fields = {
                        searchkey: query.toUpperCase(),
                        pageNo: 1,
                        resultsDesired: intResultLimit
                    }

                    if ($inputField.prop('resultMeta') && prevQuery.toUpperCase() === query.toUpperCase()) {
                        let meta = $inputField.prop('resultMeta');

                        fields.pageNo = meta.page + 1;

                    }

                    prevQuery = query;

                    settings.url += "?" + objToUrlParam(fields);
                    return settings;
                },
                transform: function (res) {
                    if (res.hasOwnProperty('data')) {

                        $inputField.prop('resultMeta', res.paging);
                        return res.data ? res.data : [];
                    }
                    else {
                        ApiErrorException(res);
                        return [];
                    }
                }
            },
        });
    },
    accounts: function ($inputField, intResultLimit, funcFieldQuery = null, exceptResults = []) {
        let prevQuery;

        return new Bloodhound({
            datumTokenizer: Bloodhound.tokenizers.obj.whitespace('companyname'),
            queryTokenizer: Bloodhound.tokenizers.whitespace,
            transform: function (res) {
                if (res.hasOwnProperty('data')) {
                    return res.data;
                }
                else {
                    ApiErrorException(res);
                    return [];
                }
            },
            remote: {
                url: urlSetter.replace('Action', 'search-accounts').replace('Controller', 'request-loa-ledger').replace('Area', 'requestloa'),
                prepare: function (query, settings) {
                    let fields = {
                        searchkey: query.toUpperCase(),
                        pageNo: 1,
                        resultsDesired: intResultLimit
                    }

                    if ($inputField.prop('resultMeta') && prevQuery.toUpperCase() === query.toUpperCase()) {
                        let meta = $inputField.prop('resultMeta');

                        fields.pageNo = meta.page + 1;

                    }

                    prevQuery = query;

                    settings.url += "?" + objToUrlParam(fields);
                    return settings;
                },
                transform: function (res) {
                    if (res.hasOwnProperty('data')) {

                        $inputField.prop('resultMeta', res.paging);
                        return res.data ? res.data : [];
                    }
                    else {
                        ApiErrorException(res);
                        return [];
                    }
                }
            },
        });

    },
}


//function sanitizeQuery(str) {
//    return str.replace(/[^0-9a-zA-Z\s-]/g, " ");
//}