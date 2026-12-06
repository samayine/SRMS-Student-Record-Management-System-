# SRMS Frontend (`frontend/`)

React + Vite + Tailwind CSS frontend for the Student Record Management System monorepo.

## Features

- **JWT Auth & RBAC (`/` & `/signup`)**: Role-based login (Admin, Teacher, Student, Parent), Parent signup linked to Student ID, `ProtectedRoute` guards, and 1-click Quick Demo Sign-In.
- **Admin Dashboard (`/admin/*`)**: Live DB metrics, Student & Teacher CRUD, Payment Status management, grade-level Exam Schedules, and interactive Period Schedule editor.
- **Teacher Dashboard (`/teacher/dashboard/*`)**: Profile & password updates, semester Grade Input (`20 / 10 / 20 / 50`) persisted to PostgreSQL, Exam Schedule viewer, editable Weekly Schedule, and student Performance feedback.
- **Student & Parent Dashboards (`/student/*`, `/parent/*`)**: Real-time overview cards, upcoming events, semester Grade Results with SQL-computed class averages & dynamic class rank, Weekly Periods, Exam Schedules, Teacher Performance feedback, and Parent Tuition Payment history.

## Commands

```bash
npm ci
npm run dev       # Vite dev server on http://localhost:3000 (proxies /api -> http://localhost:4000)
npm run lint      # ESLint across src/
npm run build     # Production bundle in dist/
npm run preview   # Preview dist/ locally
```

See the [root README](../README.md) for PostgreSQL, Docker Compose, and Express API setup.
