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


# --- Query helpers used by app.py routes ---

def get_all_courses():
    return get_db().execute("SELECT name, duration, seats FROM courses ORDER BY id").fetchall()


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
