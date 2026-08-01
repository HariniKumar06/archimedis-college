import os
import random

from flask import Flask, render_template, request, redirect, url_for, flash, session

import database

app = Flask(__name__)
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


@app.context_processor
def inject_asset_version():
    style_path = os.path.join(app.static_folder, "css", "style.css")
    try:
        version = int(os.path.getmtime(style_path))
    except OSError:
        version = 0
    return {"asset_version": version}


app.jinja_env.filters["slugify"] = slugify


@app.route("/")
def home():
    return render_template("index.html", courses=database.get_all_courses())


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/courses")
def courses_page():
    return render_template("courses.html", courses=database.get_all_courses())


@app.route("/courses/<slug>")
def course_detail(slug):
    for course in database.get_all_courses():
        if slugify(course["name"]) == slug:
            about = database.get_department_info(course["name"])
            return render_template("course_detail.html", course=course, about=about)
    flash("Course not found.")
    return redirect(url_for("courses_page"))


@app.route("/admissions")
def admissions():
    return render_template("admissions.html")


@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        name = request.form.get("name")
        email = request.form.get("email")
        flash(f"Thank you {name}! We'll reply to {email} soon.")
        return redirect(url_for("contact"))
    return render_template("contact.html")


@app.route("/register", methods=["GET", "POST"])
def register():
    if "captcha" not in session:
        session["captcha"] = generate_captcha()

    def render_form(form_data):
        return render_template(
            "register.html",
            form_data=form_data,
            faculties=faculties,
            degree_levels=degree_levels,
            states=states,
            courses=database.get_all_courses(),
            captcha=session["captcha"],
        )

    if request.method == "POST":
        action = request.form.get("action")
        form_data = request.form.to_dict()

        if action == "send_otp":
            mobile = request.form.get("mobile", "").strip()
            if not (mobile.isdigit() and len(mobile) == 10):
                flash("Enter a valid 10-digit mobile number before requesting an OTP.")
            else:
                otp = f"{random.randint(1000, 9999)}"
                session["otp"] = otp
                session["otp_mobile"] = mobile
                flash(f"Demo OTP for +91{mobile}: {otp} (no SMS gateway in this demo, so it's shown here instead)")
            session["captcha"] = generate_captcha()
            return render_form(form_data)

        if action == "refresh_captcha":
            session["captcha"] = generate_captcha()
            return render_form(form_data)

        # action == "submit"
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip()
        mobile = request.form.get("mobile", "").strip()
        otp_entered = request.form.get("otp", "").strip()
        state = request.form.get("state", "")
        city = request.form.get("city", "").strip()
        faculty = request.form.get("faculty", "")
        degree = request.form.get("degree", "")
        program = request.form.get("program", "")
        captcha_entered = request.form.get("captcha_input", "").strip()
        consent = request.form.get("consent")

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
            for e in errors:
                flash(e)
            return render_form(form_data)

        reference = f"APT{100000 + database.count_appointments()}"
        database.add_appointment(reference, name, email, mobile, state, city, faculty, degree, program)
        session.pop("otp", None)
        session.pop("otp_mobile", None)
        flash(f"🎉 Appointment registered! Your reference number is {reference}. Our admissions team will contact you within 2 working days.")
        return redirect(url_for("home"))

    return render_form({})


@app.route("/portal", methods=["GET", "POST"])
def portal():
    if request.method == "POST":
        student_id = request.form.get("student_id")
        password = request.form.get("password")
        student = database.get_student(student_id)

        if student and student["password"] == password:
            session["student_id"] = student_id
            return redirect(url_for("dashboard"))
        else:
            flash("Invalid Student ID or Password. Please try again.")
            return redirect(url_for("portal"))

    return render_template("portal_login.html")


def get_logged_in_student():
    """Helper: returns the logged-in student dict, or None."""
    student_id = session.get("student_id")
    if not student_id:
        return None, None
    return student_id, database.get_student(student_id)


@app.route("/dashboard")
def dashboard():
    student_id, student = get_logged_in_student()
    if not student:
        flash("Please log in to access the Student Portal.")
        return redirect(url_for("portal"))
    return render_template("dashboard.html", student=student)


@app.route("/course-details")
def course_details():
    student_id, student = get_logged_in_student()
    if not student:
        flash("Please log in to access this page.")
        return redirect(url_for("portal"))
    subjects_by_semester = database.get_curriculum(student["course"])
    return render_template("course_details.html", student=student, subjects_by_semester=subjects_by_semester)


@app.route("/attendance-sheet")
def attendance_sheet():
    student_id, student = get_logged_in_student()
    if not student:
        flash("Please log in to access this page.")
        return redirect(url_for("portal"))
    records = database.get_attendance_records(student_id)
    present_count = len([r for r in records if r["status"] == "Present"])
    total = len(records)
    return render_template("attendance_sheet.html", student=student, records=records, present_count=present_count, total=total)


@app.route("/year-info")
def year_info_page():
    student_id, student = get_logged_in_student()
    if not student:
        flash("Please log in to access this page.")
        return redirect(url_for("portal"))
    info = database.get_year_info(student["year"])
    return render_template("year_info.html", student=student, info=info)


@app.route("/logout")
def logout():
    session.pop("student_id", None)
    flash("You have been logged out.")
    return redirect(url_for("home"))


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=os.environ.get("RENDER") is None,
    )