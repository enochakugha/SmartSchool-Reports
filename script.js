/* =========================================
   SMARTSCHOOL REPORT MANAGEMENT SYSTEM
   JAVASCRIPT FILE
========================================= */


/* =========================================
   LOCAL STORAGE CONFIGURATION
========================================= */

// Key used to store student records
const KEY = 'smartschool-students-v1';

// Shortcut for selecting HTML elements
const $ = id => document.getElementById(id);

// Array for storing student information
let students;


// Retrieve saved student records
try {

    students = JSON.parse(localStorage.getItem(KEY));

    if (!Array.isArray(students)) {
        throw Error();
    }

} catch {

    students = [];

}


// Function to save student records
const save = () => {

    localStorage.setItem(
        KEY,
        JSON.stringify(students)
    );

};


/* =========================================
   STUDENT GRADING SYSTEM
========================================= */

// Function to determine student grade
const grade = avg => {

    if (avg >= 70) {
        return 'A';
    }

    else if (avg >= 60) {
        return 'B';
    }

    else if (avg >= 50) {
        return 'C';
    }

    else if (avg >= 45) {
        return 'D';
    }

    else {
        return 'F';
    }

};


/* =========================================
   CALCULATE STUDENT AVERAGE
========================================= */

const average = s => {

    // Get all subject scores
    const values = Object.values(s.scores);

    // Calculate average if scores exist
    if (values.length > 0) {

        const total = values.reduce(
            (a, b) => a + b,
            0
        );

        return total / values.length;

    }

    return null;

};


/* =========================================
   DISPLAY SYSTEM NOTIFICATIONS
========================================= */

const notify = text => {

    $('message').textContent = text;

};


/* =========================================
   DISPLAY STUDENT RECORDS
========================================= */

function render() {

    // Display total number of students
    $('studentCount').textContent = students.length;


    // Get students with recorded scores
    const reported = students.filter(
        s => average(s) !== null
    );


    // Display number of reports
    $('reportCount').textContent = reported.length;


    // Calculate class average
    $('classAverage').textContent = reported.length
        ? (
            reported.reduce(
                (sum, s) => sum + average(s),
                0
            ) / reported.length
          ).toFixed(1) + '%'
        : '0%';


    /* =====================================
       STUDENT DROPDOWN
    ===================================== */

    const selected = $('studentSelect').value;

    // Clear existing dropdown options
    $('studentSelect').replaceChildren();


    // Add students to dropdown
    students.forEach(s => {

        const opt = new Option(
            `${s.name} (${s.id})`,
            s.id
        );

        $('studentSelect').add(opt);

    });


    // Maintain previously selected student
    if (students.some(s => s.id === selected)) {

        $('studentSelect').value = selected;

    }


    /* =====================================
       SEARCH STUDENTS
    ===================================== */

    const query = $('search')
        .value
        .trim()
        .toLowerCase();


    // Clear existing table records
    $('rows').replaceChildren();


    // Filter student records
    students
        .filter(s =>

            [
                s.name,
                s.id,
                s.className
            ].some(x =>

                x.toLowerCase().includes(query)

            )

        )
        .forEach(s => {

            const avg = average(s);

            // Create table row
            const tr = document.createElement('tr');


            // Student information
            const studentData = [

                s.name,

                s.id,

                s.className,

                Object.keys(s.scores).length,

                avg === null
                    ? '—'
                    : avg.toFixed(1) + '%',

                avg === null
                    ? '—'
                    : grade(avg)

            ];


            // Add student information to table
            studentData.forEach(value => {

                const td = document.createElement('td');

                td.textContent = value;

                tr.append(td);

            });


            /* =============================
               ACTION BUTTONS
            ============================= */

            const actions = document.createElement('td');


            // Create report button
            const view = document.createElement('button');

            view.className = 'secondary';

            view.textContent = 'Report';


            // Display student report
            view.addEventListener('click', () => {

                printReport(s.id);

            });


            // Create delete button
            const del = document.createElement('button');

            del.className = 'danger';

            del.textContent = 'Delete';


            // Delete student record
            del.addEventListener('click', () => {

                if (confirm(`Delete ${s.name}?`)) {

                    students = students.filter(
                        x => x.id !== s.id
                    );

                    save();

                    render();

                    notify('Student deleted.');

                }

            });


            // Add buttons to table
            actions.append(view, del);

            tr.append(actions);

            $('rows').append(tr);

        });

}


/* =========================================
   STUDENT REGISTRATION
========================================= */

$('studentForm').addEventListener('submit', e => {

    // Prevent page refresh
    e.preventDefault();


    // Get student information
    const name = $('studentName').value.trim();

    const id = $('studentId').value.trim();

    const className = $('studentClass').value.trim();


    // Check for empty fields
    if (!name || !id || !className) {

        return notify('Complete all fields.');

    }


    // Check for duplicate student ID
    if (
        students.some(
            s => s.id.toLowerCase() === id.toLowerCase()
        )
    ) {

        return notify('Student ID already exists.');

    }


    // Add new student
    students.push({

        name,

        id,

        className,

        scores: {}

    });


    // Save student information
    save();


    // Clear registration form
    e.target.reset();


    // Update dashboard
    render();


    // Display success message
    notify('Student registered successfully.');

});


/* =========================================
   ENTER STUDENT SUBJECT SCORES
========================================= */

$('scoreForm').addEventListener('submit', e => {

    // Prevent page refresh
    e.preventDefault();


    // Find selected student
    const student = students.find(
        s => s.id === $('studentSelect').value
    );


    // Get entered score
    const raw = $('score').value;

    const score = Number(raw);


    // Check if student exists
    if (!student) {

        return notify('Register a student first.');

    }


    // Validate score
    if (
        raw.trim() === '' ||
        !Number.isFinite(score) ||
        score < 0 ||
        score > 100
    ) {

        return notify('Enter a score from 0 to 100.');

    }


    // Save subject score
    student.scores[$('subject').value] = score;


    // Save records
    save();


    // Update dashboard
    render();


    // Display success message
    notify(
        'Score saved. Entering the same subject again updates its score.'
    );

});


/* =========================================
   SEARCH FUNCTIONALITY
========================================= */

$('search').addEventListener('input', render);


/* =========================================
   GENERATE STUDENT REPORT
========================================= */

function printReport(id) {

    // Find student by ID
    const s = students.find(
        x => x.id === id
    );


    // Stop if student does not exist
    if (!s) {
        return;
    }


    // Calculate student average
    const avg = average(s);


    // Open report in new browser window
    const win = window.open('', '_blank');


    // Check if pop-ups are blocked
    if (!win) {

        return notify(
            'Allow pop-ups to print the report.'
        );

    }


    /* =====================================
       PROTECT HTML CONTENT
    ===================================== */

    const escapeHtml = t =>

        String(t).replace(
            /[&<>"']/g,

            c => ({

                '&': '&amp;',

                '<': '&lt;',

                '>': '&gt;',

                '"': '&quot;',

                "'": '&#39;'

            }[c])

        );


    /* =====================================
       CREATE SUBJECT SCORE ROWS
    ===================================== */

    const rows = Object.entries(s.scores)

        .map(([subject, score]) => `

            <tr>

                <td>${escapeHtml(subject)}</td>

                <td>${score}</td>

            </tr>

        `)

        .join('');


    /* =====================================
       CREATE STUDENT REPORT PAGE
    ===================================== */

    win.document.write(`

        <!DOCTYPE html>

        <html lang="en">

        <head>

            <title>Student Report</title>

            <style>

                body {
                    font: 16px Arial;
                    max-width: 700px;
                    margin: 40px auto;
                    color: #1c2940;
                }

                h1 {
                    color: #1748a0;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                td,
                th {
                    padding: 12px;
                    border: 1px solid #ccd5e5;
                    text-align: left;
                }

            </style>

        </head>

        <body>

            <h1>SmartSchool Report Card</h1>


            <p>

                <b>Name:</b>
                ${escapeHtml(s.name)}

                <br>

                <b>ID:</b>
                ${escapeHtml(s.id)}

                <br>

                <b>Class:</b>
                ${escapeHtml(s.className)}

            </p>


            <table>

                <tr>

                    <th>Subject</th>

                    <th>Score / 100</th>

                </tr>

                ${
                    rows ||
                    '<tr><td colspan="2">No scores yet</td></tr>'
                }

            </table>


            <h2>

                Average:
                ${
                    avg === null
                        ? 'N/A'
                        : avg.toFixed(1) + '%'
                }

            </h2>


            <h2>

                Grade:
                ${
                    avg === null
                        ? 'N/A'
                        : grade(avg)
                }

            </h2>


            <p>Demonstration report only</p>


            <button onclick="window.print()">

                Print / Save as PDF

            </button>

        </body>

        </html>

    `);


    // Finish writing report
    win.document.close();

}


/* =========================================
   INITIALIZE APPLICATION
========================================= */

// Display student records when page loads
render();