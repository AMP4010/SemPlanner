const COURSE_CATALOG = {
    "CS201": [
        { id: "CS201-A", time: "Mon 10:00-11:30" }, { id: "CS201-B", time: "Tue 13:00-14:30" }
    ],
    "CS202": [
        { id: "CS202-A", time: "Wed 10:00-11:30" }, { id: "CS202-B", time: "Thu 13:00-14:30" }
    ],
    "CS203": [
        { id: "CS203-A", time: "Fri 10:00-11:30" }
    ],
    "ECE210": [
        { id: "ECE210-A", time: "Mon 10:00-11:30" },
        { id: "ECE210-B", time: "Thu 09:00-10:30" }
    ],
    "ECE220": [
        { id: "ECE220-A", time: "Wed 10:00-11:30" }
    ],
    "ECE230": [
        { id: "ECE230-A", time: "Tue 13:00-14:30" }
    ],
    "SST101": [
        { id: "SST101-A", time: "Mon 10:00-11:30" }
    ],
    "SST102": [
        { id: "SST102-A", time: "Thu 09:00-10:30" }
    ],
    "SST103": [
        { id: "SST103-A", time: "Wed 13:00-14:30" }
    ]
};

function solveSchedule(coursesToSchedule, currentSchedule, allSchedules) {
    if (coursesToSchedule.length === 0) {
        allSchedules.push([...currentSchedule]);
        return;
    }
    const courseName = coursesToSchedule[0];
    const remainingCourses = coursesToSchedule.slice(1);
    const sections = COURSE_CATALOG[courseName];

    for (const section of sections) {
        let hasConflict = false;
        for (const existingCourse of currentSchedule) {
            if (existingCourse.time === section.time) {
                hasConflict = true; break;
            }
        }
        if (!hasConflict) {
            currentSchedule.push(section);
            solveSchedule(remainingCourses, currentSchedule, allSchedules);
            currentSchedule.pop();
        }
    }
}

function getCombinations(array, k) {
    const results = [];
    function combine(startIndex, currentCombo) {
        if (currentCombo.length === k) {
            results.push([...currentCombo]);
            return;
        }
        for (let i = startIndex; i < array.length; i++) {
            currentCombo.push(array[i]);
            combine(i + 1, currentCombo);
            currentCombo.pop();
        }
    }
    combine(0, []);
    return results;
}

function filterSolutions(solutions, preference) {
    if (preference === "none") return solutions;
    const getScore = (schedule) => {
        let score = 0;
        for (const course of schedule) {
            const startTime = parseInt(course.time.split(" ")[1].split(":")[0]);
            if (preference === "mornings" && startTime < 12) score++;
            else if (preference === "afternoons" && startTime >= 12) score++;
        }
        return score;
    };
    return solutions.sort((a, b) => getScore(b) - getScore(a));
}

let allSolutions = [];
let currentSolutionIndex = 0;

const solveButton = document.getElementById("solve-button");
const resetButton = document.getElementById("reset-button");
const prevButton = document.getElementById("prev-solution");
const nextButton = document.getElementById("next-solution");
const statusText = document.getElementById("solution-status");
const errorMsg = document.getElementById("error-message");
const grid = document.getElementById("schedule-grid");
const outputPanel = document.querySelector(".schedule-output");

solveButton.addEventListener("click", () => {
    const selectedECE = Array.from(document.querySelectorAll(".elective-ece:checked")).map(cb => cb.value);
    const selectedSST = Array.from(document.querySelectorAll(".elective-sst:checked")).map(cb => cb.value);

    const minECE = 2;
    const minSST = 1;

    outputPanel.classList.remove("hidden");

    if (selectedECE.length < minECE) {
        showError(`You must select at least ${minECE} ECE electives.`);
        clearSchedule();
        statusText.textContent = "0 of 0";
        prevButton.disabled = true;
        nextButton.disabled = true;
        return;
    }
    if (selectedSST.length < minSST) {
        showError(`You must select at least ${minSST} SST elective.`);
        clearSchedule();
        statusText.textContent = "0 of 0";
        prevButton.disabled = true;
        nextButton.disabled = true;
        return;
    }

    const coreCourses = ["CS201", "CS202", "CS203"];
    const eceCombinations = getCombinations(selectedECE, minECE);
    const sstCombinations = getCombinations(selectedSST, minSST);

    const goalSets = [];
    for (const eceCombo of eceCombinations) {
        for (const sstCombo of sstCombinations) {
            goalSets.push([...coreCourses, ...eceCombo, ...sstCombo]);
        }
    }

    let solutions = [];
    for (const set of goalSets) {
        const currentSetSolutions = [];
        solveSchedule(set, [], currentSetSolutions);
        solutions.push(...currentSetSolutions);
    }

    const preference = document.querySelector('input[name="preference"]:checked').value;
    allSolutions = filterSolutions(solutions, preference);
    currentSolutionIndex = 0;

    if (allSolutions.length > 0) {
        displayCurrentSolution();
    } else {
        clearSchedule();
        showError("Impossible Schedule: No combination of your selected electives could be scheduled without a conflict.");
        statusText.textContent = "0 of 0";
        prevButton.disabled = true;
        nextButton.disabled = true;
    }
});

resetButton.addEventListener("click", () => {
    document.querySelectorAll(".elective-ece, .elective-sst").forEach(cb => cb.checked = false);
    document.querySelector('input[name="preference"][value="none"]').checked = true;
    clearSchedule();
    showError("");
    statusText.textContent = "";
    prevButton.disabled = true;
    nextButton.disabled = true;
    outputPanel.classList.add("hidden");
});

function showError(message) {
    errorMsg.textContent = message;
}

function displayCurrentSolution() {
    const schedule = allSolutions[currentSolutionIndex];
    displaySchedule(schedule);
    showError("");

    statusText.textContent = `Solution ${currentSolutionIndex + 1} of ${allSolutions.length}`;
    prevButton.disabled = (currentSolutionIndex === 0);
    nextButton.disabled = (currentSolutionIndex === allSolutions.length - 1);
}

prevButton.addEventListener("click", () => {
    if (currentSolutionIndex > 0) { currentSolutionIndex--; displayCurrentSolution(); }
});
nextButton.addEventListener("click", () => {
    if (currentSolutionIndex < allSolutions.length - 1) { currentSolutionIndex++; displayCurrentSolution(); }
});

function displaySchedule(schedule) {
    clearSchedule();
    grid.innerHTML = `
        <tr><th>Time</th><th>Monday</th><th>Tuesday</th><th>Wednesday</th><th>Thursday</th><th>Friday</th></tr>
        <tr><td>09:00</td><td data-day="Mon" data-time="09:00"></td><td data-day="Tue" data-time="09:00"></td><td data-day="Wed" data-time="09:00"></td><td data-day="Thu" data-time="09:00"></td><td data-day="Fri" data-time="09:00"></td></tr>
        <tr><td>10:00</td><td data-day="Mon" data-time="10:00"></td><td data-day="Tue" data-time="10:00"></td><td data-day="Wed" data-time="10:00"></td><td data-day="Thu" data-time="10:00"></td><td data-day="Fri" data-time="10:00"></td></tr>
        <tr><td>11:00</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td>12:00</td><td></td><td></td><td></td><td></td><td></td></tr>
        <tr><td>13:00</td><td data-day="Mon" data-time="13:00"></td><td data-day="Tue" data-time="13:00"></td><td data-day="Wed" data-time="13:00"></td><td data-day="Thu" data-time="13:00"></td><td data-day="Fri" data-time="13:00"></td></tr>
        <tr><td>14:00</td><td data-day="Mon" data-time="14:00"></td><td data-day="Tue" data-time="14:00"></td><td data-day="Wed" data-time="14:00"></td><td data-day="Thu" data-time="14:00"></td><td data-day="Fri" data-time="14:00"></td></tr>
    `;
    for (const course of schedule) {
        const [day, times] = course.time.split(" ");
        const [startTime] = times.split("-");
        const cell = document.querySelector(`td[data-day="${day}"][data-time="${startTime}"]`);
        if (cell) {
            cell.textContent = course.id;
            cell.style.backgroundColor = "#e0f7fa";
        }
    }
}
function clearSchedule() { grid.innerHTML = ""; }