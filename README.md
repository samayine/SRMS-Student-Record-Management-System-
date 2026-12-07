# Student Record Management System (SRMS)

A full-stack monorepo web application for managing student records, assessments, academic schedules, exam timetables, performance remarks, tuition payments, and analytics across **Admin**, **Teacher**, **Student**, and **Parent** portals.

## Features

- **Authentication & Role-Based Access Control (RBAC)**: JWT authentication (`POST /api/v1/auth/login`), parent self-registration linked to an enrolled Student ID, session hydration (`/auth/me`), password updates, and `ProtectedRoute` portal guards.
- **Admin Portal (`/admin/*`)**:
  - Live KPIs and interactive SVG analytics charts (tuition fee breakdown, school-wide grade distribution, enrollment by grade level, and subject averages).
  - Full CRUD for **Students**, **Teachers**, **Payments**, **Exam Schedules**, and **Class Period Schedules**.
  - **CSV Workflows**: Filtered student roster CSV export and an atomic **Bulk CSV Student Import** modal (`POST /api/v1/admin/students/bulk`) with client-side preview, row-level validation, and downloadable CSV template.
- **Teacher Portal (`/teacher/dashboard/*`)**:
  - Subject-scoped analytics dashboard with semester filtering, pass rate/average stats, score distribution histogram, and class comparison chart.
  - Semester **Grade Input** (`Test 1: 20`, `Assignment: 10`, `Test 2: 20`, `Final: 50`) with a live reactive score histogram and **Export CSV**.
  - **Exam Schedule** viewer, editable **Weekly Schedule**, and student **Performance Remarks** logger.
- **Student Portal (`/student/*`)**:
  - Student overview and upcoming events carousel.
  - Semester **Grade Results** with a grouped Semester 1 vs. Semester 2 subject comparison chart.
  - Print-optimized **Report Card** (`/student/report-card`) with `@media print` A4 layout, cumulative GPA/rank, teacher remarks, and one-click **Print / Save as PDF**.
  - Weekly **Period Schedule**, **Exam Schedule**, and **Performance Remarks**.
- **Parent Portal (`/parent/*`)**:
  - Linked child overview, **Grade Results** (with class average/highest comparison and Semester 1 vs. 2 chart), printable **Report Card**, **Exam Schedule**, **Performance Remarks**, and **Tuition Payment** history.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`frontend/`)** | React 18, Vite 5, Tailwind CSS 3, React Router 6, Framer Motion, React Icons, custom interactive SVG charts |
| **Backend (`server/`)** | Node.js 20, Express 4, PostgreSQL (`pg`), JWT (`jsonwebtoken`), `bcryptjs`, `zod`, `helmet`, `cors`, `express-rate-limit` |
| **Database (`docker-compose.yml`)** | PostgreSQL 16 (`srms-postgres` on port `5433`), versioned SQL migrations, idempotent demo seed |
| **Testing & CI** | `node:test` + `supertest` (API), Vitest + React Testing Library + jsdom (Web), Playwright (E2E), GitHub Actions |

## Project Structure

```text
.
├── .github/workflows/ci.yml     # CI pipeline (Postgres 16, lint, API, Vitest, build, Playwright)
├── docker-compose.yml           # Local PostgreSQL 16 database service
├── e2e/                         # Playwright end-to-end specs across all 4 portals
├── playwright.config.js         # Playwright test runner & API/Vite webServer config
├── package.json                 # Root monorepo orchestration scripts
├── server/
│   ├── db/
│   │   ├── migrations/          # Versioned SQL schema migrations
│   │   ├── migrate.js           # SQL migration runner
│   │   └── seed.js              # Idempotent demo data seeder
│   ├── src/
│   │   ├── config/env.js        # Zod-validated environment configuration
│   │   ├── db/pool.js           # PostgreSQL pool & transaction helper
│   │   ├── middleware/          # JWT auth, RBAC, Zod validation, error handler
│   │   ├── routes/              # /api/v1/{auth,reference,admin,teacher,student,parent}
│   │   └── services/            # Academic transcripts, ranking & analytics SQL queries
│   └── tests/                   # Backend integration tests (auth, RBAC, analytics, bulk CSV)
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── academic/        # GradeResultsView, ReportCardView, schedules, performance views
    │   │   ├── auth/            # ProtectedRoute guard & tests
    │   │   ├── charts/          # Interactive SVG BarChart, DonutChart, ChartCard & tests
    │   │   ├── layout/          # Responsive DashboardLayout with mobile drawer & print rules
    │   │   └── ui/              # StatusBadge
    │   ├── context/             # AuthContext & JWT session management
    │   ├── features/            # Login, Admin, Teacher, Student, Parent portals
    │   ├── services/            # apiClient fetch wrapper
    │   ├── test/                # Vitest + Testing Library setup
    │   └── utils/               # RFC 4180 CSV parser/exporter with formula-injection protection
    ├── netlify.toml
    └── vite.config.js           # Dev proxy (/api -> http://localhost:4000) & Vitest config
```

## API Surface

All API endpoints are served under `/api/v1`:

| Namespace | Key Endpoints |
| :--- | :--- |
| **Health & Reference** | `GET /health`, `GET /reference/classes`, `GET /reference/subjects` |
| **Auth** | `POST /auth/login`, `POST /auth/register-parent`, `GET /auth/me`, `PATCH /auth/password` |
| **Admin** | `GET /admin/overview`, `GET /admin/analytics`, CRUD `/admin/{students,teachers,payments,exams}`, `POST /admin/students/bulk`, `GET/PUT /admin/periods` |
| **Teacher** | `GET /teacher/analytics`, `GET/PUT /teacher/grades`, `GET /teacher/exams`, `GET/PUT /teacher/schedule`, `POST /teacher/performance` |
| **Student** | `GET /student/overview`, `GET /student/grades`, `GET /student/report-card`, `GET /student/exams`, `GET /student/periods`, `GET /student/performance` |
| **Parent** | `GET /parent/overview`, `GET /parent/grades`, `GET /parent/report-card`, `GET /parent/exams`, `GET /parent/performance`, `GET /parent/payments` |

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Docker & Docker Compose (or a local PostgreSQL 16 instance)

### 1. Install Dependencies

```bash
npm install
npm --prefix server ci
npm --prefix frontend ci
```

### 2. Configure & Start PostgreSQL

```bash
cp server/.env.example server/.env
npm run db:up
npm run db:migrate
npm run db:seed
```

### 3. Run API & Frontend

In two terminals from the repository root:

```bash
npm run dev:api   # Express REST API on http://localhost:4000
npm run dev:web   # Vite frontend on http://localhost:3000 (proxies /api -> :4000)
```

### Demo Accounts (Seeded)

All seeded accounts share the password `Password123!` (or use the **Quick Demo Sign-In** buttons on the login screen):

| Role | Identifier | Portal Route |
| :--- | :--- | :--- |
| **Admin** | `admin@srms-academy.edu` | `/admin` |
| **Teacher** | `teacher@srms-academy.edu` | `/teacher/dashboard` |
| **Student** | `ST/4536/7` (or `abebe.kebede@srms-academy.edu`) | `/student` |
| **Parent** | `parent@srms-academy.edu` | `/parent` |

## Verification & CI

```bash
npm run lint      # ESLint across frontend/ and server/
npm run test:api  # Backend integration tests against PostgreSQL
npm run test:web  # Frontend Vitest + React Testing Library suite
npm run test:e2e  # Playwright end-to-end tests across all portals
npm run build     # Production Vite bundle in frontend/dist
```

GitHub Actions ([ci.yml](.github/workflows/ci.yml)) runs migrations, seeding, ESLint, backend integration tests, frontend component tests, production build, and Playwright E2E tests automatically on pushes and pull requests to `main`.

## License

Available for educational and portfolio use.
