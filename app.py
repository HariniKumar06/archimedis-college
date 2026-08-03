import os
import random
from functools import wraps

from flask import Flask, abort, jsonify, request, send_from_directory, session

import database

FRONTEND_DIST = os.path.join(os.path.dirname(__file__), "frontend", "dist")

# static_folder=None disables Flask's automatic static route, which would
# otherwise collide with the catch-all SPA route below (both match /<path:...>,
# and Flask's implicit rule wins by registration order) and 404 on refresh of
# any deep client-side route like /register.
app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-key-change-later")
app.teardown_appcontext(database.close_db)
database.init_db(app)

# Dropdown data for the appointment registration form
faculties = ["Engineering", "Business & Management", "Science & Humanities"]
degree_levels = ["Undergraduate (UG)", "Postgraduate (PG)"]
states = [
    "Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana",
    "Maharashtra", "Gujarat", "Rajasthan", "Delhi", "Uttar Pradesh",
    "West Bengal", "Punjab", "Bihar", "Madhya Pradesh", "Odisha",
]


def generate_captcha():
    pool = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # no O/0/I/1 to avoid ambiguity
    return "".join(random.choices(pool, k=6))


def slugify(name):
    return name.lower().replace(" ", "-")


@app.route("/api/courses")
def api_courses():
    courses = [dict(c) for c in database.get_all_courses()]
    for course in courses:
        course["slug"] = slugify(course["name"])
    return jsonify(courses)


@app.route("/api/courses/<slug>")
def api_course_detail(slug):
    for course in database.get_all_courses():
        if slugify(course["name"]) == slug:
            about = database.get_department_info(course["name"])
            course_dict = dict(course)
            course_dict["slug"] = slug
            return jsonify({"course": course_dict, "about": about})
    return jsonify({"error": "Course not found."}), 404


@app.route("/api/contact", methods=["POST"])
def api_contact():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    message = (data.get("message") or "").strip()
    if not all([name, email, message]):
        return jsonify({"success": False, "error": "Please fill in all fields."}), 400
    return jsonify({"success": True, "message": f"Thank you {name}! We'll reply to {email} soon."})


@app.route("/api/register/meta")
def api_register_meta():
    if "captcha" not in session:
        session["captcha"] = generate_captcha()
    return jsonify({
        "faculties": faculties,
        "degree_levels": degree_levels,
        "states": states,
        "courses": [dict(c) for c in database.get_all_courses()],
        "captcha": session["captcha"],
    })


@app.route("/api/register/send-otp", methods=["POST"])
def api_register_send_otp():
    data = request.get_json(silent=True) or {}
    mobile = (data.get("mobile") or "").strip()

    if not (mobile.isdigit() and len(mobile) == 10):
        ok = False
        message = "Enter a valid 10-digit mobile number before requesting an OTP."
    else:
        otp = f"{random.randint(1000, 9999)}"
        session["otp"] = otp
        session["otp_mobile"] = mobile
        ok = True
        message = f"Demo OTP for +91{mobile}: {otp} (no SMS gateway in this demo, so it's shown here instead)"

    session["captcha"] = generate_captcha()
    return jsonify({"ok": ok, "message": message, "captcha": session["captcha"]})


@app.route("/api/register/refresh-captcha", methods=["POST"])
def api_register_refresh_captcha():
    session["captcha"] = generate_captcha()
    return jsonify({"captcha": session["captcha"]})


@app.route("/api/register/submit", methods=["POST"])
def api_register_submit():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    mobile = (data.get("mobile") or "").strip()
    otp_entered = (data.get("otp") or "").strip()
    state = data.get("state") or ""
    city = (data.get("city") or "").strip()
    faculty = data.get("faculty") or ""
    degree = data.get("degree") or ""
    program = data.get("program") or ""
    captcha_entered = (data.get("captcha_input") or "").strip()
    consent = data.get("consent")

    errors = []
    if not all([name, email, mobile, state, city, faculty, degree, program]):
        errors.append("Please fill in all required fields.")
    if not session.get("otp") or otp_entered != session.get("otp") or mobile != session.get("otp_mobile"):
        errors.append("OTP verification failed. Please request a fresh OTP for this mobile number and try again.")
    if captcha_entered.upper() != session.get("captcha", "").upper():
        errors.append("Captcha does not match.")
    if not consent:
        errors.append("Please authorise us to contact you before submitting.")

    session["captcha"] = generate_captcha()

    if errors:
        return jsonify({"success": False, "errors": errors, "captcha": session["captcha"]}), 400

    reference = f"APT{100000 + database.count_appointments()}"
    database.add_appointment(reference, name, email, mobile, state, city, faculty, degree, program)
    session.pop("otp", None)
    session.pop("otp_mobile", None)
    return jsonify({
        "success": True,
        "reference": reference,
        "message": f"Appointment registered! Your reference number is {reference}. Our admissions team will contact you within 2 working days.",
    })


def get_logged_in_student():
    """Helper: returns the logged-in student dict, or None."""
    student_id = session.get("student_id")
    if not student_id:
        return None, None
    return student_id, database.get_student(student_id)


def student_to_dict(student):
    student_dict = dict(student)
    student_dict.pop("password", None)
    return student_dict


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        student_id, student = get_logged_in_student()
        if not student:
            return jsonify({"error": "Please log in to access this resource."}), 401
        return view(student_id, student, *args, **kwargs)
    return wrapped


@app.route("/api/portal/login", methods=["POST"])
def api_portal_login():
    data = request.get_json(silent=True) or {}
    student_id = data.get("student_id")
    password = data.get("password")
    student = database.get_student(student_id)

    if student and student["password"] == password:
        session["student_id"] = student_id
        return jsonify({"success": True, "student": student_to_dict(student)})
    return jsonify({"success": False, "error": "Invalid Student ID or Password. Please try again."}), 401


@app.route("/api/portal/logout", methods=["POST"])
def api_portal_logout():
    session.pop("student_id", None)
    return jsonify({"success": True})


@app.route("/api/portal/me")
def api_portal_me():
    _, student = get_logged_in_student()
    if not student:
        return jsonify({"authenticated": False})
    return jsonify({"authenticated": True, "student": student_to_dict(student)})


@app.route("/api/course-details")
@login_required
def api_course_details(_student_id, student):
    subjects_by_semester = database.get_curriculum(student["course"])
    subjects_by_semester = {
        semester: [dict(subject) for subject in subjects]
        for semester, subjects in subjects_by_semester.items()
    }
    return jsonify({"student": student_to_dict(student), "subjects_by_semester": subjects_by_semester})


@app.route("/api/attendance-sheet")
@login_required
def api_attendance_sheet(student_id, student):
    records = [dict(r) for r in database.get_attendance_records(student_id)]
    present_count = len([r for r in records if r["status"] == "Present"])
    total = len(records)
    return jsonify({
        "student": student_to_dict(student),
        "records": records,
        "present_count": present_count,
        "total": total,
    })


@app.route("/api/year-info")
@login_required
def api_year_info(_student_id, student):
    info = database.get_year_info(student["year"])
    if info is None:
        return jsonify({"error": "No academic info for this year."}), 404
    return jsonify({"student": student_to_dict(student), "info": dict(info)})


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def spa(path):
    """Serve the built React app, falling back to index.html for client-side routes."""
    if path.startswith("api/"):
        abort(404)
    full_path = os.path.join(FRONTEND_DIST, path)
    if path and os.path.isfile(full_path):
        return send_from_directory(FRONTEND_DIST, path)
    if path.startswith("assets/"):
        abort(404)
    return send_from_directory(FRONTEND_DIST, "index.html")


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=os.environ.get("RENDER") is None,
    )
