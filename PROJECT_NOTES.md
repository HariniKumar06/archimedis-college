# College Website — Project Memory File

## 1. What this project is
A full college website with a public-facing site (Home, About, Courses,
Admissions, Contact) AND a **Student Portal** with login, dashboard,
course curriculum viewer, attendance sheet, and year-wise academic info.

Built with **Python (Flask)** for the backend and **HTML/CSS (Jinja2
templates)** for the frontend. Data is persisted in a local **SQLite**
database (`college.db`), auto-created and seeded with demo data on first
run — no separate DB server to install, keeping the demo self-contained.

Built as a portfolio/interview submission project, July 2026.

---

## 2. Tech Stack
| Layer      | Tool                  | Why |
|------------|-----------------------|-----|
| Backend    | Flask 3.0.3           | Lightweight, beginner-friendly, industry-standard for small Python web apps |
| Templating | Jinja2 (built into Flask) | Lets HTML reuse a common layout via `{% extends %}` |
| Sessions   | Flask `session`       | Tracks logged-in student without a database |
| Styling    | Plain CSS (no framework) | Full control, zero extra installs, easy to explain in an interview |
| Data       | SQLite (`sqlite3`, Python stdlib) | Real persistence with zero extra installs — no DB server needed |

---

## 3. Folder Structurecollege_website/
├── app.py # All routes & logic
├── database.py # SQLite schema, seed data, query helpers
├── college.db # Auto-created + seeded on first run (gitignored)
├── requirements.txt # Python dependencies
├── PROJECT_NOTES.md # This file
├── templates/ # MUST be a direct sibling of app.py (Flask default)
│ ├── base.html # Shared layout (navbar, footer, flash messages)
│ ├── index.html # Home page (+ Features section)
│ ├── about.html
│ ├── courses.html
│ ├── admissions.html
│ ├── contact.html
│ ├── portal_login.html # Student login form
│ ├── dashboard.html # Post-login dashboard (3 clickable cards)
│ ├── course_details.html # Semester-wise subjects + codes
│ ├── attendance_sheet.html # Day-by-day attendance table
│ └── year_info.html # Semester, exams, holidays, notices
└── static/
└── css/
└── style.css # All styling
---

## 4. Features Overview

### Public site
- Home, About, Courses, Admissions, Contact pages
- Contact form using POST + flash messages for confirmation
- "Why Choose Us" features section with 3 icon cards

### Student Portal (login-protected)
- `/portal` — login form (Student ID + Password)
- `/dashboard` — shows student name + 3 clickable info cards
- `/course-details` — semester-wise subject list with subject codes,
  notes availability, question bank availability
- `/attendance-sheet` — full day-by-day attendance log with
  Present/Absent shown in color, plus an overall summary count
- `/year-info` — current semester, upcoming exam date, holidays, notices
- `/logout` — clears session, returns to Home

**Demo login credentials (for interview demo):**
- Student ID: `S1001` / Password: `pass123` (Ananya Sharma, CS, 2nd Year)
- Student ID: `S1002` / Password: `pass456` (Rahul Verma, BA, 1st Year)

### How login protection works
Every portal page checks `session.get('student_id')` at the top of its
route. If nobody's logged in, it flashes a message and redirects to
`/portal`. This is a simple version of what real apps call
"authentication middleware."

---

## 5. Design System
- **Primary color (dark green):** `#0b3d2e` — navbar, footers, headings, table headers
- **Accent color (gold):** `#ffd700` — buttons, hover links
- **Background:** `#f7f9fb`
- **Text:** `#222`
- **Font:** System UI stack — `'Segoe UI', Arial, sans-serif`
- **Cards:** white background, soft shadow, rounded corners (8–10px)
- **Data tables:** dark green header row, white body, hover highlight,
  green text for "Present", red text for "Absent"
- **Layout pattern:** `max-width: 1100px` centered containers

---

## 6. How to run this project
```bash
# 1. Activate virtual environment
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

# 2. Install dependencies (only once)
pip install -r requirements.txt

# 3. Run the app
python app.py

# 4. Open in browser
http://127.0.0.1:5000
```

**IMPORTANT:** `templates/` must sit directly next to `app.py` (not nested
inside `static/` or any other folder) — this caused a
`TemplateNotFound` error during development and was fixed by moving the
folder back to the project root.

---

## 7. Bugs found & fixed during development (good interview talking points)
1. **Empty files after paste:** `base.html` and `style.css` were created
   but ended up 0 bytes — content didn't save on first paste. Diagnosed
   by checking file sizes directly rather than guessing. Fixed by
   re-pasting and confirming the "unsaved changes" dot disappeared in
   the editor tab.
2. **Wrong folder nesting:** `templates/` accidentally ended up inside
   `static/css/templates/` instead of the project root, causing
   `jinja2.exceptions.TemplateNotFound: index.html`. Diagnosed by
   listing the full folder tree and comparing it against where Flask's
   `render_template()` expects `templates/` to live (a sibling of
   `app.py`). Fixed by moving the folder back to root.

---

## 8. Things to say in the interview
- "I used Flask because it's lightweight and shows clean separation of
  concerns — routes in `app.py`, views in `templates/`, styling in `static/`."
- "I used Jinja2 template inheritance to avoid repeating the navbar/footer
  HTML on every page."
- "I built a simple session-based login system for the Student Portal —
  each protected route checks if a student is logged in before rendering."
- "Data is persisted in SQLite via Python's built-in `sqlite3` module —
  `database.py` owns the schema, seeding, and query helpers, so `app.py`
  never writes raw SQL inline. It's a small step from here to PostgreSQL
  if this needed to run at real scale."
- "I hit a couple of real bugs during development — an empty template file
  and a misplaced folder — and debugged both by checking file sizes and
  folder structure directly rather than guessing."

---

## 9. Possible next steps (mention as "future improvements" if asked)
- Password hashing (currently plain text — fine for a demo, not for production)
- Admin page to add/edit courses, students, attendance records
- Let students download their attendance sheet as PDF
- Deploy live using Render or PythonAnywhere (free tiers)