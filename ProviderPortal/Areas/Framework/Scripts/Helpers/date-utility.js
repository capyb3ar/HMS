function parseJsonDate(jsonDateString) {
    return new Date(parseInt(jsonDateString.replace('/Date(', '')));
}

//Check if date is valid
function checkDateMMDDYYYY(date) {
    if (moment(date).isSameOrBefore("01/01/1900", "day")) {
        return false;
    }
    else {
        return true;
    }
}

// Check daterange 
function ledgerCheckDateRange(maxDays = 90, filterDt) {
    return function (inputDateTo, inputDateFrom, ) {
        let _dateto = moment(inputDateTo.val());
        let _datefrom = moment(inputDateFrom.val());

        if (maxDays == 0) {
            filterDt();
            return true;
        }

        if (inputDateFrom.val() == "") {
            inputDateFrom.val(_dateto.format('MM/DD/YYYY'));
            _datefrom = moment(inputDateFrom.val());
        }

        if (_dateto.isBefore(_datefrom.format(), 'day')) {
            inputDateFrom.datepicker('setDate', _dateto.format('MM/DD/YYYY'));
        }

        if (_dateto.diff(_datefrom.format(), "day") >= maxDays && maxDays != 0) {
            toastrInfo("You are attempting to pull a very large amount of data. It is advisable to add another filter option to get an optimized result or minimized the date range to 90 days only.");
            return false;
        } else {
            filterDt();
        }
    }
}

// Convert Datetime to MM/DD/YYYY
// 01/01/1990
function convertDateMMDDYYYY(date, returnOriginal = false) {
    let momentDate = moment(new Date(date)).isSameOrBefore("01/01/1900", "day") ? "01/01/1900" : moment(new Date(date)).format("MM/DD/YYYY");
    //"12/31/1899"

    if (momentDate === "01/01/1900") {
        if (returnOriginal) {
            return momentDate;
        } else {
            return "//";
        }

    }
    return momentDate;
}

// Convert Datetime to MMMM YYYY
// January 1990
function convertDateMMMMYYYY(date) {
    return moment(new Date(date)).format("MMMM YYYY");
}

// Convert Datetime to MMM D, YYYY
// Jan 01, 1990
function convertDateMMMDDYYYY(date) {
    return moment(new Date(date)).format("MMM DD, YYYY");
}

// Convert Datetime to MMM DD, YYYY
// January 01, 1990
function convertDateMMMMDDYYYY(date) {
    return moment(new Date(date)).format("MMMM DD, YYYY");
}

// Convert Datetime to MM
// 01
function convertDateMM(date) {
    return moment(new Date(date)).format("MM");
}

// Convert Datetime to MMMM
// January
function convertDateMMMM(date) {
    return moment(new Date(date)).format("MMMM");
}

// Convert Datetime to YYYY
// 1990
function convertDateYYYY(date) {
    return moment(new Date(date)).format("YYYY");
}

// Convert Datetime to hhmmA
// 01:01 AM
function convertTimehhmmA(date) {
    return moment(new Date(date)).format("hh:mm A");
}

// Convert Datetime to hmmA
// 1:01 AM
function convertTimehmmA(date) {
    return moment(new Date(date)).format("h:mm A");
}

// Convert Datetime to MM/DD/YYYY HH:mm
// 01/01/1990 24:01
function convertTimeMMDDYYYYHHmm(date) {
    return moment(new Date(date)).format("MM/DD/YYYY HH:mm");
}

// Convert Datetime to MM.DD hh:mm
// 01.01 11:01
function convertDateMMDDhhmm(date) {
    return moment(new Date(date)).format("MM.DD hh:mm");
}

// Convert Datetime to MM.DD hh:mm A
// 01.01 11:01 AM
function convertDateMMDDhhmmA(date) {
    return moment(new Date(date)).format("MM.DD hh:mm A");
}

// Convert Datetime to MM/DD/YYYY - hh:mm A
// 01/01/1990 - 01:01 AM
function convertTimeMMDDYYYYhhmmA(date) {
    if (moment(new Date(date)).format("MM/DD/YYYY") === "01/01/1900") {
        return "//";
    }
    return moment(new Date(date)).format("MM/DD/YYYY - hh:mm A");
}


// Convert Datetime to MMM D
// Jan 01, 1990
function convertDateMMMDD(date) {
    return moment(new Date(date)).format("MMM DD");
}

//Check if date is equal to default date 01/01/1900
function isDateDefault(date) {
    if (moment(new Date(date)).format("MM/DD/YYYY") === "01/01/1900") {
        return true;
    }
    else {
        return false;
    }
}

// string: MM/DD/YYYY
function dateNullOrEmpty(date) {
    if (date === null || date === "" || date === "//") {
        return "01/01/1990";
    } else {
        return convertDateMMDDYYYY(date);
    }
}

// string: MM/DD/YYYY
function dateToday() {
    return convertDateMMDDYYYY(new Date());
}

function getAgeFromBirthDate(birthdate) {
    return moment().diff(new Date(birthdate), 'years', false);
}

function getAgeInDaysFromBirthDate(birthdate) {
    return moment().diff(new Date(birthdate), 'days', false);
}

function getSpecificAgefromBirthDate(birthdate) { //"MM/DD/YYYY


    let duration = moment.duration(moment().diff(moment(new Date(birthdate))));

    //get years 
    let years = Math.floor(duration.asYears());
    let months = Math.floor(duration.asMonths()) - (years * 12);
    let days = Math.round(duration.asDays() - (years * 365.25) - (months * 30.4167));
    //get duration of birthdate from start of year

    //let days = duration.days - years.toDays - months.toDays
    return years + " Yrs Old, " + months + " Month/s, " + days + " Day/s";

}

// string: MM/DD/YYYY
function addDate(date, d = 0) {
    return date === "" ? "" : convertDateMMDDYYYY(moment(date).add(d, 'days'));
}
// string: MM/DD/YYYY
function subtractDate(d) {
    return date === "" ? "" : convertDateMMDDYYYY(moment().subtract(d, 'days'));
}

// string: MM/DD/YYYY
function subtractDateV2(whatToSubtract = 'days' || 'months' || 'years', subtrahend = 0, dateToSubtract = dateToday()) {
    return dateToSubtract === "" ? convertDateMMDDYYYY(moment().subtract(subtrahend, whatToSubtract)) : convertDateMMDDYYYY(moment(dateToSubtract).subtract(subtrahend, whatToSubtract));
}

// string: MM/DD/YYYY
function addDateV2(whatToAdd = 'days' || 'months' || 'years', addend = 0, dateToAdd = dateToday()) {
    return dateToAdd === "" ? convertDateMMDDYYYY(moment().add(addend, whatToAdd)) : convertDateMMDDYYYY(moment(dateToAdd).add(addend, whatToAdd));
}

// string: MM/DD/YYYY
function addYearsDate(date, y = 0) {
    return date === "" ? "" : convertDateMMDDYYYY(moment(date).add(y, 'years'));
}

//const getYearsFromUpTo = (back) => {
//    const year = new Date().getFullYear();
//    return Array.from({ length: back }, (v, i) => year - back + i + 1);
//};


// moment object: { start: startDate, end: endDate }
function getMonthDateRange(year, month) {

    // month in moment is 0 based, so 9 is actually october, subtract 1 to compensate
    // array is 'year', 'month', 'day', etc
    var startDate = moment([year, month - 1]);

    // Clone the value before .endOf()
    var endDate = moment(startDate).endOf('month');

    // make sure to call toDate() for plain JavaScript date type
    return { start: startDate, end: endDate };
}

Date.prototype.addDays = function (days) {
    this.setDate(this.getDate() + parseInt(days));
    return this;
};
Date.prototype.subtractDays = function (days) {
    this.setDate(this.getDate() - parseInt(days));
    return this;
};