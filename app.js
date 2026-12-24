
// ========================================
// LIFE COUNTDOWN - MAIN APPLICATION ENGINE
// ========================================

// 1. CONNECT HTML ELEMENTS

const $ = (id) => document.getElementById(id);

// 2. APPLICATION VARIABLES

let birthDate = null;
let lifespan = 70;
let timer = null;
let calendarSignature = "";

// 3. TIME CONSTANTS

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;


// ========================================
// 4. DATE FUNCTIONS
// ========================================

// Convert YYYY-MM-DD into a local date.

function parseDate(value) {
    const [year, month, day] = value.split("-").map(Number);

    return new Date(year, month - 1, day);
}


// Add years while handling leap-year birthdays.

function addYears(date, years) {
    const result = new Date(date);

    const originalMonth = result.getMonth();
    const originalDay = result.getDate();

    result.setDate(1);
    result.setFullYear(result.getFullYear() + years);
    result.setMonth(originalMonth);

    const lastDay = new Date(
        result.getFullYear(),
        originalMonth + 1,
        0
    ).getDate();

    result.setDate(Math.min(originalDay, lastDay));

    return result;
}


// Add months safely.

function addMonths(date, months) {
    const result = new Date(date);

    const originalDay = result.getDate();

    result.setDate(1);
    result.setMonth(result.getMonth() + months);

    const lastDay = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate();

    result.setDate(Math.min(originalDay, lastDay));

    return result;
}


// Display dates in Indian format.

function formatDate(date) {
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ========================================
// 5. CALCULATE REMAINING TIME
// ========================================

function getRemainingParts(now, end) {

    let cursor = new Date(now);

    let years = 0;
    let months = 0;

    // Calculate complete remaining years.

    while (years < 150) {

        const next = addYears(cursor, 1);

        if (next > end) {
            break;
        }

        cursor = next;
        years++;
    }


    // Calculate complete remaining months.

    while (months < 12) {

        const next = addMonths(cursor, 1);

        if (next > end) {
            break;
        }

        cursor = next;
        months++;
    }


    // Calculate remaining days and time.

    const remainingMs = Math.max(0, end - cursor);

    const days = Math.floor(remainingMs / DAY);

    const afterDays = remainingMs - days * DAY;

    const hours = Math.floor(afterDays / 3600000);

    const minutes = Math.floor(
        (afterDays % 3600000) / 60000
    );

    const seconds = Math.floor(
        (afterDays % 60000) / 1000
    );

    return {
        years,
        months,
        days,
        hours,
        minutes,
        seconds
    };
}


// ========================================
// 6. GENERATE LIFE CALENDAR
// ========================================

function updateCalendar(now, end) {

    const calendar = $("lifeCalendar");

    // Total weeks in estimated lifetime.

    const totalWeeks = Math.ceil(
        (end - birthDate) / WEEK
    );

    // Weeks already elapsed.

    const passedWeeks = Math.max(
        0,
        Math.min(
            totalWeeks,
            Math.floor((now - birthDate) / WEEK)
        )
    );

    // Avoid rebuilding the calendar every second.

    const signature = totalWeeks + "-" + passedWeeks;

    if (signature === calendarSignature) {
        return;
    }

    calendarSignature = signature;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < totalWeeks; i++) {

        const week = document.createElement("div");

        week.className = i < passedWeeks
            ? "week used"
            : "week";

        week.title = `Week ${i + 1}: ${
            i < passedWeeks ? "Passed" : "Remaining"
        }`;

        fragment.appendChild(week);
    }

    calendar.replaceChildren(fragment);

    // Display remaining weeks.

    $("weeksDisplay").textContent =
        Math.max(0, totalWeeks - passedWeeks)
        .toLocaleString("en-IN");
}


// ========================================
// 7. MAIN COUNTDOWN FUNCTION
// ========================================

function updateCountdown() {

    if (!birthDate) {
        return;
    }

    const now = new Date();

    // Calculate estimated end date.

    const end = addYears(birthDate, lifespan);

    // Total estimated lifetime.

    const totalLife = end - birthDate;

    // Time already elapsed.

    const elapsed = now - birthDate;

    // Time remaining.

    const remaining = Math.max(0, end - now);


    // Calculate percentage.

    const percentage = totalLife > 0
        ? Math.max(
            0,
            Math.min(100, (elapsed / totalLife) * 100)
        )
        : 100;


    // Calculate years, months, days and time.

    const parts = getRemainingParts(now, end);


    // Update main countdown.

    $("mainYears").textContent = parts.years;

    $("months").textContent = parts.months;

    $("days").textContent = parts.days;

    $("hours").textContent = parts.hours;

    $("minutes").textContent = parts.minutes;

    $("seconds").textContent = parts.seconds;


    // Update life progress.

    $("percentage").textContent =
        percentage.toFixed(2) + "%";

    $("remainingPercent").textContent =
        (100 - percentage).toFixed(2) + "% REMAINING";

    $("progressBar").style.width =
        percentage + "%";


    // Update personal information.

    $("birthDisplay").textContent =
        formatDate(birthDate);

    $("endDisplay").textContent =
        formatDate(end);

    $("lifespanDisplay").textContent =
        lifespan + " YEARS";


    // Update calendar.

    updateCalendar(now, end);


    // Show completed countdown.

    if (remaining <= 0) {

        $("mainYears").textContent = "0";

        $("months").textContent = "0";

        $("days").textContent = "0";

        $("hours").textContent = "0";

        $("minutes").textContent = "0";

        $("seconds").textContent = "0";
    }
}


// ========================================
// 8. SAVE PERSONAL SETTINGS
// ========================================

function saveSettings() {

    const dobValue = $("dob").value;

    const lifeValue = Number($("lifespan").value);

    const error = $("errorMessage");

    error.textContent = "";


    // Check date of birth.

    if (!dobValue) {

        error.textContent =
            "Please select your date of birth.";

        return;
    }


    const selectedDate = parseDate(dobValue);

    const today = new Date();

    today.setHours(0, 0, 0, 0);


    // Validate date.

    const normalizedDate = [
        selectedDate.getFullYear(),
        String(selectedDate.getMonth() + 1).padStart(2, "0"),
        String(selectedDate.getDate()).padStart(2, "0")
    ].join("-");

    if (
        !Number.isFinite(selectedDate.getTime()) ||
        normalizedDate !== dobValue
    ) {

        error.textContent =
            "Please enter a valid date.";

        return;
    }


    // DOB cannot be in the future.

    if (selectedDate > today) {

        error.textContent =
            "Date of birth cannot be in the future.";

        return;
    }


    // Validate lifespan.

    if (
        !Number.isInteger(lifeValue) ||
        lifeValue < 1 ||
        lifeValue > 150
    ) {

        error.textContent =
            "Enter a lifespan between 1 and 150 years.";

        return;
    }


    // Save values.

    birthDate = selectedDate;

    lifespan = lifeValue;

    localStorage.setItem(
        "lifeBirthDate",
        dobValue
    );

    localStorage.setItem(
        "lifeExpectancy",
        String(lifespan)
    );


    // Reset calendar when settings change.

    calendarSignature = "";


    // Close settings.

    $("settingsModal").classList.add("hidden");


    // Start countdown.

    startCountdown();
}


// ========================================
// 9. START LIVE COUNTDOWN
// ========================================

function startCountdown() {

    if (timer) {
        clearInterval(timer);
    }

    updateCountdown();

    timer = setInterval(updateCountdown, 1000);
}


// ========================================
// 10. SETTINGS BUTTONS
// ========================================

$("settingsBtn").addEventListener("click", () => {

    $("settingsModal").classList.remove("hidden");

});


$("closeSettings").addEventListener("click", () => {

    if (birthDate) {

        $("settingsModal").classList.add("hidden");

    }

});


$("saveSettings").addEventListener("click", saveSettings);


// ========================================
// 11. LOAD PREVIOUSLY SAVED SETTINGS
// ========================================

function loadSettings() {

    const savedDOB = localStorage.getItem("lifeBirthDate");

    const savedLifespan = localStorage.getItem("lifeExpectancy");


    if (savedDOB && savedLifespan) {

        $("dob").value = savedDOB;

        $("lifespan").value = savedLifespan;

        birthDate = parseDate(savedDOB);

        lifespan = Number(savedLifespan);


        const today = new Date();

        today.setHours(0, 0, 0, 0);


        if (
            !Number.isFinite(birthDate.getTime()) ||
            birthDate > today ||
            !Number.isInteger(lifespan) ||
            lifespan < 1 ||
            lifespan > 150
        ) {

            birthDate = null;

            $("settingsModal").classList.remove("hidden");

            return;
        }

        startCountdown();

    } else {

        $("settingsModal").classList.remove("hidden");

    }

}


// ========================================
// 12. START APPLICATION
// ========================================

loadSettings();
