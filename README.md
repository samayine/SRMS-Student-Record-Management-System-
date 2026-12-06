# Student Record Management System (SRMS)

A role-based React web application for managing student records, grades, academic schedules, exam timetables, and fee statuses across four user portals: **Admin**, **Teacher**, **Student**, and **Parent**.

> **Current Status:** Interactive frontend prototype (React + Vite + Tailwind CSS) using local state and sample data. Authentication, persistent storage, and REST API integration are scheduled for upcoming milestones.

## Key Features by Role

- **Authentication Preview (`/`, `/signup`)**: Role selector login screen with client-side validation and a Parent registration form.
- **Admin Portal (`/admin/*`)**: Dashboard overview with live student/teacher counts, Student & Teacher CRUD tables, Payment Status management with search/status filtering, Exam Schedule management by grade, and interactive Period Schedule editing.
- **Teacher Portal (`/teacher/dashboard/*`)**: Profile overview, Grade Input table with per-component score limits (`Test 1: 20`, `Assignment: 10`, `Test 2: 20`, `Final: 50`) and class/section/search filtering, Exam Schedule search, Weekly Teaching Schedule editor, and Performance feedback form.
- **Student Portal (`/student/*`)**: Overview cards, Semester Grade Results with calculated average and rank, Weekly Class Period timetable, Exam Schedule, and Performance summary.
- **Parent Portal (`/parent/*`)**: Overview of linked child details, Semester Grade Results, Tuition Payment Status, Exam Schedule, and Weekly Performance report.

## Tech Stack

- **React** 18.3.1 & **React Router DOM** 6.26.2
- **Vite** 5.4.8
- **Tailwind CSS** 3.4.11 & **PostCSS** / **Autoprefixer**
- **Framer Motion** 11.9.0
- **React Icons** 5.3.0
- **ESLint** 9.9.0 (React, React Hooks, React Refresh plugins)
- **Netlify** SPA routing configuration (`SRMS/netlify.toml` & `SRMS/public/_redirects`)

## Project Structure

```text
SRMS/
├── public/
│   ├── _redirects
│   └── logo.png
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── academic/     # Shared Student/Parent/Teacher academic views
│   │   ├── layout/       # Shared responsive DashboardLayout & drawer nav
│   │   └── ui/           # Shared UI primitives (StatusBadge)
│   ├── data/             # Mock academic & admin seed datasets
│   ├── features/
│   │   ├── Login/        # Login & Parent signup pages
│   │   ├── admin/        # Admin dashboard, forms & CRUD pages
│   │   ├── teacher/      # Teacher dashboard, grade entry & schedules
│   │   ├── student/      # Student portal entry & overview
│   │   └── parent/       # Parent portal entry, overview & payments
│   ├── App.jsx
│   ├── index.css
│   └── index.jsx
├── index.html
├── netlify.toml
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 18+ (verified with Node v20) and npm

### Run Locally

```bash
cd SRMS
npm ci
npm run dev
```

The dev server starts at `http://localhost:3000`.

### Scripts

```bash
npm run lint      # Run ESLint across the project
npm run build     # Build production bundle into SRMS/dist
npm run preview   # Preview the production build locally
```

## Roadmap

1. **Milestone 1 (Complete):** Repo hygiene, case-sensitive Linux build fixes, ESLint cleanup, routing/layout repairs, and CRUD/schedule bug fixes.
2. **Milestone 2 (Complete):** Shared responsive `DashboardLayout` with mobile drawer, Student/Parent component deduplication, shared `StatusBadge`, and live Admin metrics/search.
3. **Milestone 3:** Backend REST API integration, real authentication & role-based route guards, and cross-role data persistence.
4. **Milestone 4:** Analytics charts, printable/PDF report cards, CSV import/export, and 1-click demo role access.
5. **Milestone 5:** Unit/component tests (Vitest + Testing Library), E2E smoke tests (Playwright), and GitHub Actions CI.

## License

Available for educational and portfolio use.
