import sqlite3
from pathlib import Path

from flask import g

DB_PATH = Path(__file__).parent / "college.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    duration TEXT NOT NULL,
    seats INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS students (
    student_id TEXT PRIMARY KEY,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    course TEXT NOT NULL,
    year TEXT NOT NULL,
    attendance TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course TEXT NOT NULL,
    semester TEXT NOT NULL,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    notes TEXT NOT NULL,
    question_bank TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id TEXT NOT NULL REFERENCES students(student_id),
    date TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS year_info (
    year TEXT PRIMARY KEY,
    current_semester TEXT NOT NULL,
    exam_start TEXT NOT NULL,
    holidays TEXT NOT NULL,
    notice TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS department_info (
    course TEXT PRIMARY KEY,
    about TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS appointment_requests (
    reference TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    mobile TEXT NOT NULL,
    state TEXT NOT NULL,
    city TEXT NOT NULL,
    faculty TEXT NOT NULL,
    degree TEXT NOT NULL,
    program TEXT NOT NULL
);
"""


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


def close_db(exception=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(app):
    with app.app_context():
        db = get_db()
        db.executescript(SCHEMA)
        _seed_if_empty(db)
        db.commit()


def _seed_if_empty(db):
    if db.execute("SELECT COUNT(*) FROM courses").fetchone()[0] > 0:
        return

    db.executemany(
        "INSERT INTO courses (name, duration, seats) VALUES (?, ?, ?)",
        [
            ("Computer Science", "4 Years", 60),
            ("Business Administration", "3 Years", 50),
            ("Electronics Engineering", "4 Years", 40),
            ("Information Technology", "4 Years", 30),
        ],
    )

    db.executemany(
        "INSERT INTO students (student_id, password, name, course, year, attendance) VALUES (?, ?, ?, ?, ?, ?)",
        [
            ("S1001", "pass123", "Ananya Sharma", "Computer Science", "2nd Year", "92%"),
            ("S1002", "pass456", "Rahul Verma", "Business Administration", "1st Year", "88%"),
        ],
    )

    db.executemany(
        "INSERT INTO subjects (course, semester, code, name, notes, question_bank) VALUES (?, ?, ?, ?, ?, ?)",
        [
            ("Computer Science", "Semester 3", "CS301", "Data Structures", "Available", "Available"),
            ("Computer Science", "Semester 3", "CS302", "Computer Organization", "Available", "Available"),
            ("Computer Science", "Semester 3", "CS303", "Discrete Mathematics", "Available", "Available"),
            ("Computer Science", "Semester 3", "CS304", "Object Oriented Programming", "Available", "Available"),
            ("Computer Science", "Semester 4", "CS401", "Database Management Systems", "Available", "Available"),
            ("Computer Science", "Semester 4", "CS402", "Operating Systems", "Available", "Available"),
            ("Computer Science", "Semester 4", "CS403", "Design and Analysis of Algorithms", "Available", "Available"),
            ("Computer Science", "Semester 4", "CS404", "Computer Networks", "Available", "Available"),
            ("Business Administration", "Semester 1", "BA101", "Principles of Management", "Available", "Available"),
            ("Business Administration", "Semester 1", "BA102", "Business Economics", "Available", "Available"),
            ("Business Administration", "Semester 1", "BA103", "Financial Accounting", "Available", "Available"),
            ("Business Administration", "Semester 2", "BA201", "Marketing Management", "Available", "Available"),
            ("Business Administration", "Semester 2", "BA202", "Business Statistics", "Available", "Available"),
            ("Business Administration", "Semester 2", "BA203", "Organizational Behavior", "Available", "Available"),
        ],
    )

    db.executemany(
        "INSERT INTO attendance_records (student_id, date, subject, status) VALUES (?, ?, ?, ?)",
        [
            ("S1001", "2026-07-01", "Data Structures", "Present"),
            ("S1001", "2026-07-02", "Computer Organization", "Present"),
            ("S1001", "2026-07-03", "Discrete Mathematics", "Absent"),
            ("S1001", "2026-07-04", "Object Oriented Programming", "Present"),
            ("S1001", "2026-07-07", "Data Structures", "Present"),
            ("S1002", "2026-07-01", "Principles of Management", "Present"),
            ("S1002", "2026-07-02", "Business Economics", "Absent"),
            ("S1002", "2026-07-03", "Financial Accounting", "Present"),
        ],
    )

    db.executemany(
        "INSERT INTO year_info (year, current_semester, exam_start, holidays, notice) VALUES (?, ?, ?, ?, ?)",
        [
            ("2nd Year", "Semester 4", "10 Nov 2026", "Aug 15 (Independence Day), Oct 2 (Gandhi Jayanti)",
             "Mid-semester exams begin in the first week of September."),
            ("1st Year", "Semester 2", "15 Nov 2026", "Aug 15 (Independence Day), Oct 2 (Gandhi Jayanti)",
             "Orientation feedback survey due by August 5th."),
        ],
    )

    db.executemany(
        "INSERT INTO department_info (course, about) VALUES (?, ?)",
        [
            (
                "Computer Science",
                "The Department of Computer Science and Engineering is one of Archimedis "
                "College's founding departments, running continuously since the college's "
                "establishment in 1985. Over four decades, it has grown alongside the "
                "software industry itself, starting with a single computer lab and now "
                "housing dedicated facilities for programming, data structures, and "
                "systems design.\n\n"
                "Students work through a curriculum built around problem-solving: data "
                "structures and algorithms in the early semesters, followed by database "
                "management systems, operating systems, and computer networks as the "
                "foundation for specialization. The department encourages hands-on coding "
                "from day one rather than treating programming as a theory subject.\n\n"
                "Faculty maintain close ties with the local IT industry, and final-year "
                "students regularly complete internships at software firms in Chennai "
                "before graduating. The department's placement record reflects this — most "
                "CS graduates receive job offers before their final semester ends."
            ),
            (
                "Business Administration",
                "Where the engineering departments are built around labs, Business "
                "Administration is built around the case study — real (and disguised) "
                "business situations that students argue through in small groups before a "
                "professor ever gives an opinion. It's a deliberately different teaching "
                "style within Archimedis College, closer to a discussion seminar than a "
                "lecture hall.\n\n"
                "The three-year program moves from foundational management and economics "
                "in year one, through financial accounting and organizational behavior, "
                "into marketing management and business statistics by year two, building "
                "toward a final year where students design and pitch a business plan of "
                "their own choosing.\n\n"
                "A number of graduates go on to join family businesses or start their own "
                "ventures rather than take a traditional corporate job, and the department "
                "leans into this: an informal 'entrepreneurship hour' runs most Friday "
                "afternoons, open to any student who wants feedback on a business idea, "
                "whether or not they're enrolled in the course that semester."
            ),
            (
                "Electronics Engineering",
                "Electronics Engineering at Archimedis College sits physically apart from "
                "the other departments, in its own block, with a hardware lab that hums "
                "audibly from the corridor outside. Where Computer Science trains students "
                "to work in software, this department trains them to work with the "
                "physical layer underneath it: circuits, signal processing, embedded "
                "systems, and communication hardware.\n\n"
                "The four-year program is deliberately lab-heavy. Students spend a "
                "significant share of their timetable soldering, debugging circuits, and "
                "programming microcontrollers rather than sitting through lecture-only "
                "sessions, on the reasoning that electronics is something you learn by "
                "building, not just reading about.\n\n"
                "Because embedded systems work sits between computing and hardware, EEE "
                "graduates from Archimedis are hired both by core electronics "
                "manufacturers and by software companies building IoT and hardware-"
                "adjacent products — a broader placement spread than any other single "
                "department on campus."
            ),
            (
                "Information Technology",
                "Information Technology is Archimedis College's newest department, "
                "introduced to cover ground that a traditional Computer Science "
                "curriculum increasingly leaves out: networking, cloud infrastructure, "
                "systems administration, and security — the layer that keeps software "
                "actually running once it leaves a developer's laptop.\n\n"
                "The program is structured around infrastructure rather than application "
                "code: students work through networking fundamentals and system "
                "administration before moving into cloud platforms and security practices "
                "in later semesters, with an emphasis on operating real systems rather "
                "than only simulating them on paper.\n\n"
                "Because this is a newer department, class sizes are intentionally kept "
                "smaller than the college's older programs, and several students each year "
                "pursue industry certifications in networking and cloud platforms "
                "alongside their coursework, something the department actively encourages "
                "rather than treating as optional extra-curricular effort."
            ),
        ],
    )


# --- Query helpers used by app.py routes ---

def get_all_courses():
    return get_db().execute("SELECT name, duration, seats FROM courses ORDER BY id").fetchall()


def get_department_info(course):
    row = get_db().execute("SELECT about FROM department_info WHERE course = ?", (course,)).fetchone()
    return row["about"] if row else None


def get_student(student_id):
    return get_db().execute("SELECT * FROM students WHERE student_id = ?", (student_id,)).fetchone()


def get_curriculum(course):
    rows = get_db().execute(
        "SELECT semester, code, name, notes, question_bank FROM subjects WHERE course = ? ORDER BY id",
        (course,),
    ).fetchall()
    subjects_by_semester = {}
    for row in rows:
        subjects_by_semester.setdefault(row["semester"], []).append(row)
    return subjects_by_semester


def get_attendance_records(student_id):
    return get_db().execute(
        "SELECT date, subject, status FROM attendance_records WHERE student_id = ? ORDER BY id",
        (student_id,),
    ).fetchall()


def get_year_info(year):
    return get_db().execute("SELECT * FROM year_info WHERE year = ?", (year,)).fetchone()


def count_appointments():
    return get_db().execute("SELECT COUNT(*) FROM appointment_requests").fetchone()[0]


def add_appointment(reference, name, email, mobile, state, city, faculty, degree, program):
    db = get_db()
    db.execute(
        "INSERT INTO appointment_requests "
        "(reference, name, email, mobile, state, city, faculty, degree, program) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (reference, name, email, mobile, state, city, faculty, degree, program),
    )
    db.commit()
