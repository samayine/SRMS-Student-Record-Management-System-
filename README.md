# Student Record Management System (SRMS)

A full-stack monorepo web application for managing student records, grades, academic schedules, exam timetables, performance feedback, and tuition payments across **Admin**, **Teacher**, **Student**, and **Parent** portals.

> **Current Status:** Full-stack React + Express + PostgreSQL monorepo with JWT authentication, role-based access control (RBAC), SQL migrations/seeds, and live cross-role persistence.

## Architecture

- **Frontend (`frontend/`)**: React 18, Vite 5, Tailwind CSS 3, React Router 6, Framer Motion
- **Backend (`server/`)**: Node.js 20, Express 4, PostgreSQL (`pg`), JWT (`jsonwebtoken`), `bcryptjs`, `zod` validation, `helmet`, `express-rate-limit`
- **Database (`docker-compose.yml`)**: PostgreSQL 16 (`srms-postgres` on port `5433`) with SQL migrations (`server/db/migrations/`) and idempotent seed (`server/db/seed.js`)

## Project Structure

```text
.
├── docker-compose.yml        # PostgreSQL 16 local database service
├── package.json              # Root monorepo orchestration scripts
├── server/
│   ├── db/
│   │   ├── migrations/       # Versioned SQL schema migrations
│   │   ├── migrate.js
│   │   └── seed.js           # Idempotent demo data seeder
│   ├── src/
│   │   ├── config/env.js     # Zod-validated environment config
│   │   ├── db/pool.js        # PostgreSQL pool & transaction helper
│   │   ├── middleware/       # JWT auth, RBAC, Zod validation, error handler
│   │   ├── routes/           # /api/v1/{auth,admin,teacher,student,parent,reference}
│   │   └── services/         # Shared academic & SQL ranking queries
│   └── tests/                # node:test + supertest integration tests
└── frontend/
    ├── src/
    │   ├── components/       # DashboardLayout, ProtectedRoute, academic views, UI badges
    │   ├── context/          # AuthContext & JWT session hydration
    │   ├── features/         # Login, Admin, Teacher, Student, Parent portals
    │   └── services/         # apiClient fetch wrapper
    ├── netlify.toml
    └── vite.config.js        # Dev proxy /api -> http://localhost:4000
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Docker & Docker Compose (or a local PostgreSQL 16 instance)

### 1. Install Dependencies

```bash
npm --prefix server install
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
| Admin | `admin@srms-academy.edu` | `/admin` |
| Teacher | `teacher@srms-academy.edu` | `/teacher/dashboard` |
| Student | `ST/4536/7` (or `abebe.kebede@srms-academy.edu`) | `/student` |
| Parent | `parent@srms-academy.edu` | `/parent` |

## Verification Scripts

```bash
npm run lint      # ESLint across frontend/ and server/
npm run test:api  # Backend integration tests against PostgreSQL
npm run test:web  # Frontend Vitest + Testing Library suite
npm run test:e2e  # Playwright end-to-end tests across all portals
npm run build     # Production Vite bundle in frontend/dist
```

CI runs automatically on pushes and pull requests to `main` via [ci.yml](.github/workflows/ci.yml) with PostgreSQL 16, migrations/seed, ESLint, backend integration tests, Vitest component tests, Vite build, and Playwright E2E tests.

## Roadmap

1. **Milestone 1 (Complete):** Repo hygiene, case-sensitive Linux build fixes, ESLint cleanup, routing/layout repairs, and CRUD/schedule bug fixes.
2. **Milestone 2 (Complete):** Shared responsive `DashboardLayout` with mobile drawer, Student/Parent component deduplication, shared `StatusBadge`, and live Admin metrics/search.
3. **Milestone 3 (Complete):** Express + PostgreSQL + JWT monorepo backend, RBAC middleware, cross-role persistence, and frontend `AuthContext` + `ProtectedRoute` wiring.
4. **Milestone 4 (Complete):** Analytics charts, printable/PDF report cards, CSV import/export, and enhanced reporting.
5. **Milestone 5 (Complete):** Frontend unit/component tests (Vitest + Testing Library), Playwright E2E tests, and GitHub Actions CI.

## License

Available for educational and portfolio use.
