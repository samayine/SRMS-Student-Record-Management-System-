# Student Record Management System (SRMS)

Frontend application for managing student records, grades, academic schedules, exam timetables, and payment statuses across **Admin**, **Teacher**, **Student**, and **Parent** portals.

> **Current Status:** Interactive React + Vite + Tailwind CSS frontend using local state and sample data. Backend persistence and role-authenticated APIs are planned for Milestone 3.

## Features

- **Login & Parent Signup (`/`, `/signup`)**: Role-based portal navigation with form validation and password visibility toggles.
- **Admin Dashboard (`/admin/*`)**:
  - Live student, teacher, pending fee, and exam KPIs with Quick Actions links
  - Searchable Student & Teacher add/edit/delete management
  - Payment status tracking with search, status filters (`Paid`, `Pending`, `Unpaid`), and semantic badges
  - Grade-level Exam Schedule CRUD and interactive Period Schedule editor
- **Teacher Dashboard (`/teacher/dashboard/*`)**:
  - Profile view and preferences modal
  - Grade Input with component bounds (`20 / 10 / 20 / 50`) and class/section/search filters
  - Searchable Exam Schedule, editable Weekly Schedule, and Performance feedback form
- **Student Dashboard (`/student/*`)**:
  - Academic summary cards and upcoming events
  - Semester Grade Results with computed average and class rank
  - Weekly Period Schedule, Exam Schedule, and Performance report
- **Parent Dashboard (`/parent/*`)**:
  - Child summary, semester results, tuition Payment Status, Exam Schedule, and Performance report

## Tech Stack

- **React** 18.3.1, **React Router DOM** 6.26.2
- **Vite** 5.4.8
- **Tailwind CSS** 3.4.11
- **Framer Motion** 11.9.0
- **React Icons** 5.3.0
- **ESLint** 9.9.0

## Setup & Commands

```bash
npm ci
npm run dev       # Starts Vite dev server on http://localhost:3000
npm run lint      # Runs ESLint (0 errors / 0 warnings)
npm run build     # Outputs production bundle to dist/
npm run preview   # Serves dist/ locally
```

## Deployment

Configured for Netlify SPA hosting via [netlify.toml](netlify.toml) (`publish = "dist"`) and [public/_redirects](public/_redirects).
