//const _uc = JSON.parse($('meta[name=listuseraccess]').attr("data-uc").replace(/'/g, '"'));


//const ACCESSMESSAGE = `Hi, ${_ud.username.trim().toCapitalCasing()}! <br /><br /> It seems that your user account is not allowing you to access or use this feature. Please consult your Generali IT administrator and have them review your user permission rights. Thank You.`;

const urlSetter = "/Area/Controller/Action";
const IS_DEBUG = true;
const _ud = JSON.parse($('meta[name=userinfo]').attr("data-user"));

const projMetaTag = document.querySelector('meta[name="version"]');
const userMetaTag = document.querySelector('meta[name="userinfo"]') || null;
const MASProjectname = projMetaTag.getAttribute('data-projectname');
const global_state = {
    "mas_ver": projMetaTag.getAttribute('data-content'),
    "debug": projMetaTag.getAttribute('data-isdebug').toLowerCase == "false" ? false : true,
    "env": projMetaTag.getAttribute('data-env'),
    "dbenv": projMetaTag.getAttribute('data-dbenv'),
    "userno": userMetaTag ? userMetaTag.getAttribute('data-no') : 0,
    "fullname": userMetaTag ? userMetaTag.getAttribute('data-fullname') : "",
    "username": userMetaTag ? userMetaTag.getAttribute('data-username') : "",
    "userprofileurl": userMetaTag ? userMetaTag.getAttribute('data-profile') : "",
    "emailaddress": userMetaTag ? userMetaTag.getAttribute('data-emailaddress') : "",
    "usertype": userMetaTag ? userMetaTag.getAttribute('data-usertype') : "",
    "doctorcode": userMetaTag ? userMetaTag.getAttribute('data-doctorcode') : "",
    "doctorname": userMetaTag ? userMetaTag.getAttribute('data-doctorname') : "",
    "providercode": userMetaTag ? userMetaTag.getAttribute('data-providercode') : "",
};

const S_CONTINUE = `Do you want to continue?`;
const S_CONFIRMATION = `Confirmation`;
const S_CONFIRM_EXIT_DATA_LOST = `Are you sure you want to exit? All details entered will be lost.`;
const S_SUCCESS = `Success!`;
const S_UPLOAD_CANCELLED = `Upload has been Cancelled`;
const S_UPLOAD_ABORTED = `Upload has been aborted`;
const S_UPLOAD_RECORDS_SUCCESS = `All records has been uploaded successfully.`;
const S_SOMETHING_WENT_WRONG = `Something went wrong. Please try again.`;
const S_DISCLAIMER_AGREE = `Please read and agree with the above disclaimer.`;
const S_ANY_CHANGES_WONT_AFFECT = `Please take note that any changes that will made on this document will not affect the original content of the MAS record.`;

const S_CONFIRM_UPLOAD = function (sFileName = '') { return `You are about to upload ${sFileName}`; };
const S_UPLOAD_FAILED_ROWS = function (iFailedRowCount = 0, iTotalRowCount = 0) { return `${iFailedRowCount} / ${iTotalRowCount} records failed.`; };
const S_UPLOAD_DESCREPANCY_ROWS = function (iFailedRowCount = 0, iTotalRowCount = 0) { return `${iFailedRowCount} / ${iTotalRowCount} records failed.`; };

const S_KEEN_DATATABLE_ERROR = function (objJqXhr = { status: '', statusText: '' }) { return `An error has been reported by KDataTables: ${objJqXhr.status} ${objJqXhr.statusText}.`; };
const S_JQUERY_DATATABLE_ERROR = function (sErrMsg = '') { return `An error has been reported by DataTables: ${sErrMsg}.`; };

