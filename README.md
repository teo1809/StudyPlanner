# Study Planner

A full-stack academic dashboard built with **React 19 + Vite + Material UI** (`client/`), **Express 5 + Zod** (`server/`), and **PostgreSQL + Prisma 7** to help university students organise modules, assignments, revision sessions, and deadlines.

## Architecture (Monorepo)

- **`client/`**: React 19 SPA with React Router, Material UI, `StudyContext` connected to `/api` via Vite dev proxy, and `localStorage` used strictly for UI preferences (`themeMode`).
- **`server/`**: Express 5 REST API with Zod request validation, Prisma 7 PostgreSQL client (`@prisma/adapter-pg`), transactional updates, centralised error handling (`400`, `404`, `409`, `500`), and automated integration tests (`supertest` + `node:test`).
- **`compose.yaml`**: Optional Docker Compose definition for running a local PostgreSQL database.

## Main Features

- **Dashboard (`/`)**: Overall completion progress, summary counters (*Overdue*, *Due Soon*, *Completed*, *Overall Progress*), urgent task queue, and per-module progress bars.
- **Assignments & Revision (`/assignments`)**: Full CRUD via a validated controlled dialog, plus search and multi-criteria filtering (module, priority, completion, deadline status).
- **Modules (`/modules`)**: Manage university courses with module codes, credits, badge colours, and completion progress bars.
- **Settings (`/settings`)**: Toggle Light/Dark theme (persisted in `localStorage`), restore starter seed data in PostgreSQL, or clear all database records.
- **404 Not Found (`*`)**: Fallback page with navigation back to the Dashboard.

## REST API Endpoints

- **Modules:** `GET /api/modules`, `POST /api/modules`, `PUT /api/modules/:id`, `DELETE /api/modules/:id`
- **Assignments:** `GET /api/assignments`, `GET /api/assignments/:id`, `POST /api/assignments`, `PUT /api/assignments/:id`, `PATCH /api/assignments/:id/toggle`, `DELETE /api/assignments/:id`
- **Revision Sessions:** `GET /api/revision-sessions`, `POST /api/revision-sessions`, `PUT /api/revision-sessions/:id`, `PATCH /api/revision-sessions/:id/toggle`, `DELETE /api/revision-sessions/:id`
- **Dashboard & Maintenance:** `GET /api/dashboard/summary`, `POST /api/dashboard/reset-demo`, `DELETE /api/dashboard/clear-all`

## Known Limitations

- Single-user workspace without authentication.
- No external `.ics` calendar export or push notifications (deadlines are highlighted visually inside the app).
- Deleting a module permanently removes its linked assignments and revision sessions (after a confirmation prompt).

## Setup & Running Locally

### Prerequisites
- Node.js 20+
- PostgreSQL 16+ (local Windows service or Docker via `compose.yaml`)

### 1. Database & Environment
If using Docker for PostgreSQL:
```powershell
docker compose up -d
```

Configure `server/.env` (copy from `server/.env.example` and adjust `DATABASE_URL` if needed):
```powershell
cd server
copy .env.example .env
```

### 2. Backend Setup (`server/`)
```powershell
cd server
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```
The API runs on `http://localhost:3000`.

### 3. Frontend Setup (`client/`)
Open a second terminal:
```powershell
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:3000`.

## Running Tests & Builds

- **API integration tests (`server/`):**
  ```powershell
  cd server
  npm test
  ```
- **Client production build & lint (`client/`):**
  ```powershell
  cd client
  npm run lint
  npm run build
  ```

  ## Stopping Services & Resetting Development Data

- **Stop client & server:** Press `Ctrl + C` in both running terminals.
- **Stop PostgreSQL container (keeps data):**
  ```powershell
  docker compose stop
  ```
- **Remove container & network (keeps named volume):**
  ```powershell
  docker compose down
  ```
- **Reset demo data safely:** Use the **Restore Demo Seed Data** button on the **Settings (`/settings`)** page, or re-run the repeatable seed script:
  ```powershell
  cd server
  npm run prisma:seed
  ```
*(Avoid `docker compose down -v` during normal work, as `-v` deletes the local database volume.)*