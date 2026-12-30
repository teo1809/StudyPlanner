# Study Planner — Project Plan & Architecture

## 1. Initial Idea
- **Problem:** University students often juggle multiple modules, assignments, revision sessions, and overlapping deadlines across different syllabi, making it difficult to prioritize daily tasks and track overall progress.
- **Intended Users:** Undergraduate students managing semester coursework, deadlines, and exam revision.
- **Project Goals:** Build a focused, responsive, local-first academic dashboard that centralizes modules and tasks, highlights urgent and overdue deadlines, and calculates real-time completion progress.
- **Why This Idea Was Selected:** It directly demonstrates core React concepts—controlled forms, derived state, date comparisons, custom `localStorage` persistence, and shared state via Context/Reducer—without external API instability.

## 2. Scope
- **Must-Have Features:**
  - Dashboard overview showing completion progress, overdue tasks, tasks due soon (within 7 days), and quick summary metrics.
  - Full CRUD (Create, Read, Update, Delete) for assignments and revision sessions.
  - Module management (view modules, filter tasks by module, add/delete custom modules).
  - Multi-criteria filtering (by module, priority, completion status, and deadline window).
  - Settings page to reset demo seed data or clear all user data.
  - Persistent client-side storage via `localStorage` seeded with realistic starter data on first launch.
- **Optional Features (Nice-to-Have):**
  - Light/Dark mode toggle in Settings.
  - Sorting tasks by due date or priority.
- **Deliberately Left Out:**
  - User authentication, cloud sync, backend database, push notifications, file uploads, and chat/collaboration features (kept out to maintain focus on client-side React architecture).

## 3. User Journey
1. **First Launch:** User opens the app on the Dashboard (`/`) and immediately sees pre-populated starter modules and assignments, overall progress percentage, overdue alerts, and upcoming deadlines.
2. **Managing Modules:** User navigates to Modules (`/modules`) to review coursework per subject or add a new module with a custom color tag.
3. **Tracking & Adding Tasks:** User navigates to Assignments (`/assignments`), filters existing tasks by module, priority, or status, marks completed tasks via checkbox, or uses a controlled form to add/edit an assignment or revision session.
4. **Data Management:** User visits Settings (`/settings`) to toggle theme preferences or reset the application back to initial seed data.
5. **Error Recovery:** Navigating to an unknown URL renders a helpful 404 Not Found page with a direct link back to the Dashboard.

## 4. Application Structure
- **Routes (React Router):**
  - `/` — **DashboardPage:** Summary cards (Total, Completed, Due Soon, Overdue), overall progress bar, and urgent task list.
  - `/modules` — **ModulesPage:** Grid of academic modules with per-module task counts, progress bars, and a form to add/remove modules.
  - `/assignments` — **AssignmentsPage:** Filter bar, task list, and modal/form for creating and editing tasks.
  - `/settings` — **SettingsPage:** Theme toggle and data management controls (Reset Demo Data / Clear All Data).
  - `*` — **NotFoundPage:** Friendly 404 screen with navigation back to `/`.
- **Reusable Components (`src/components/`):**
  - `Layout.jsx` — Responsive navigation shell (AppBar + Drawer for mobile/desktop).
  - `StatCard.jsx` — Displays KPI metrics with accessible icons and labels.
  - `TaskCard.jsx` — Renders individual task details, priority chip, deadline status badge, toggle checkbox, edit, and delete actions.
  - `TaskFormDialog.jsx` — Controlled form with validation for creating and editing tasks.
  - `FilterBar.jsx` — Controls for filtering by module, priority, completion state, and deadline status.
  - `EmptyState.jsx` — Consistent feedback component when no tasks or modules match current filters.
- **Shared State & Hooks (`src/context/`, `src/hooks/`):**
  - `useLocalStorage.js` — Custom Hook synchronizing React state with `localStorage` with JSON error handling.
  - `StudyContext.jsx` — Combines `useReducer` and `useLocalStorage` to manage modules, tasks, and theme state globally.

## 5. Data Model
- **Module Object:**
  - `id`: `"mod-1"` (string)
  - `code`: `"CS301"` (string)
  - `title`: `"Web Application Development"` (string)
  - `color`: `"#1976d2"` (hex color string)
- **Task (Assignment / Revision) Object:**
  - `id`: `"task-1"` (string)
  - `title`: `"React SPA Architecture Plan"` (string)
  - `moduleId`: `"mod-1"` (references Module `id`)
  - `type`: `"Assignment"` (`"Assignment"` | `"Revision"`)
  - `priority`: `"High"` (`"Low"` | `"Medium"` | `"High"`)
  - `dueDate`: `"2026-12-05"` (ISO date string `YYYY-MM-DD`)
  - `completed`: `false` (boolean)
  - `notes`: `"Include component hierarchy and state flow."` (string)
- **Relationships:** Each `Task` references a `Module` via `moduleId`. Deleting a module either prevents deletion if tasks exist or removes associated tasks after confirmation.
- **Validation Rules:**
  - Task `title`: Required, trimmed, minimum 3 characters, maximum 100 characters.
  - Task `moduleId`: Required, must match an existing module.
  - Task `dueDate`: Required, valid ISO date string (`YYYY-MM-DD`).
  - Task `priority`: Enum (`Low`, `Medium`, `High`).
  - Task `type`: Enum (`Assignment`, `Revision`).
  - Module `code`: Required, 2–10 characters; `title`: Required, minimum 3 characters.

## 6. Data Source & Edge States
- **Data Source:** Bundled `src/data/seedData.json` provides initial modules and relative-date tasks on first launch. All user mutations persist to `localStorage` under `study_planner_data_v1`.
- **Edge States:**
  - *Initial / Loading state:* Brief initialization guard while hydrating from `localStorage`.
  - *Empty state:* Dedicated message and quick-add action when a filter returns zero results or all tasks are cleared.
  - *Corrupted storage error state:* `try/catch` fallback in `useLocalStorage` recovers gracefully to seed data and displays a non-blocking alert if stored JSON is invalid.

## 7. Interface Plan
- **Layout:** Persistent left navigation drawer on desktop (`md` and up) collapsing into a top `AppBar` with a hamburger menu on mobile (`xs`/`sm`).
- **MUI Components:** `AppBar`, `Drawer`, `Container`, `Grid`, `Card`, `CardContent`, `Chip`, `LinearProgress`, `TextField`, `Select`, `MenuItem`, `Dialog`, `Button`, `IconButton`, `Snackbar`, `Alert`.
- **Theme:** Custom Material UI theme with cohesive indigo/slate academic palette, rounded card borders (`12px`), and clear typographic hierarchy.

## 8. Accessibility Plan
- Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`).
- Explicit labels (`label`, `htmlFor`, `aria-label`) on all form inputs, icon buttons, and filter controls.
- Keyboard-accessible dialogs, drawers, and interactive controls with visible focus rings.
- Color-blind safe status indicators (combining color chips with explicit text labels like "Overdue", "Due Soon", and "Completed").
- Inline validation messages linked via `helperText` and `error` props on MUI fields.

## 9. Testing Plan
- **User Journeys:** Create a task, edit its priority/date, mark it complete (verifying Dashboard progress updates), filter by module/status, reload page (verifying `localStorage` persistence), and reset seed data.
- **Edge Cases:** Submitting empty/whitespace titles, invalid dates, deleting the last remaining task, filtering with no matches, and navigating to `/invalid-route`.
- **Date Logic:** Verify boundary dates (yesterday = Overdue, today to +7 days = Due Soon, >7 days = Upcoming).

## 10. Task Breakdown
1. Initialize Vite + React + MUI + React Router project and clean starter files.
2. Author `docs/plan.md` before feature implementation.
3. Create `seedData.json`, date helper utilities, and `useLocalStorage` custom Hook.
4. Implement `StudyContext` with `useReducer` for modules, tasks, and settings.
5. Configure MUI Theme and responsive `Layout` with React Router routes.
6. Build Dashboard page with derived stats and progress visualization.
7. Build Assignments page with `FilterBar`, `TaskCard`, and validated `TaskFormDialog`.
8. Build Modules and Settings pages plus `NotFoundPage`.
9. Test responsive layouts, keyboard navigation, edge cases, and finalize `README.md`.

## 11. Changes During Development
- **Custom SVG Icons (`src/components/Icons.jsx`)**: Lightweight reusable `SvgIcon` wrappers were created in `src/components/Icons.jsx` instead of `@mui/icons-material` to avoid package/bundler resolution issues and keep the bundle lean.
- **Separate Context Instance (`src/context/studyContextInstance.js`)**: Separated the React Context object from `StudyProvider` so Vite Fast Refresh and ESLint (`react-refresh/only-export-components`) run with zero warnings.
- **Key-based Form Reset (`TaskFormDialog.jsx`)**: Initialised form state directly in `useState` and reset it via a dynamic `key` prop rather than calling `setState` synchronously inside `useEffect`.
- **Theme Persistence (`preferences.themeMode`)**: Added Light/Dark theme persistence inside `StudyContext` and `localStorage`, wired to `getAppTheme(mode)`.

## 12. Completion Evidence
### Screenshots
- **Desktop Dashboard**: ![Desktop Dashboard](screenshots/desktop-dashboard.png)
- **Assignments & Dark Theme**: ![Assignments Dark Mode](screenshots/assignments-dark.png)
- **Mobile Responsive Navigation**: ![Mobile View](screenshots/mobile-view.png)

### Plan vs. Final Result Comparison
- **Matched Plan**: Delivered all 4 core routes (`/`, `/assignments`, `/modules`, `/settings`) plus the 404 page using React Router, `useReducer` + Context, `useLocalStorage`, and responsive Material UI components.
- **Enhancements Beyond Initial Plan**: Added a live text search filter alongside module, priority, completion, and deadline filters on Assignments, plus one-click *Restore Demo Seed Data* and *Clear All Data* controls in Settings.

## 13. Full-Stack Migration (PostgreSQL, Prisma 7 & Express 5)
- **Monorepo Structure:** Reorganised the project into `client/` (React + Vite + MUI) and `server/` (Express 5 + Prisma 7 + Zod) with a root `compose.yaml` for PostgreSQL.
- **Database Schema & Migrations:** Modelled `Module`, `Assignment`, and `RevisionSession` in PostgreSQL with Prisma migration `20261209162006_init_study_planner` and an idempotent seed script (`server/prisma/seed.js`).
- **API Contract & Error Handling:** Implemented REST endpoints under `/api/modules`, `/api/assignments`, `/api/revision-sessions`, and `/api/dashboard` with Zod validation (`400`), missing-resource checks (`404`), duplicate-code conflict handling (`409`), and transactional toggle logic (`PATCH /api/assignments/:id/toggle` updates linked revision sessions).
- **Frontend Integration:** Added `client/src/api/studyApi.js`, Vite `/api` proxy, and async `StudyContext` methods across all pages (`DashboardPage`, `AssignmentsPage`, `ModulesPage`, `SettingsPage`, `TaskFormDialog`, `Layout`). Only `preferences.themeMode` remains in `localStorage`.
- **Automated Testing:** Added `server/tests/api.test.js` using `supertest` and `node:test` covering full CRUD, `400`/`404`/`409` responses, query filtering, and transactional updates.
### API Contract Table

| Method | Path | Input / Query | Success Response | Expected Errors |
|---|---|---|---|---|
| `GET` | `/api/health` | — | `200 OK` `{ status, timestamp }` | `500` |
| `GET` | `/api/modules` | — | `200 OK` `{ data: Module[] }` | `500` |
| `POST` | `/api/modules` | Body: `{ code, title, credits, color }` | `201 Created` `{ data: Module }` | `400` (Zod), `409` (duplicate code) |
| `PUT` | `/api/modules/:id` | Param: `id`, Body: partial module | `200 OK` `{ data: Module }` | `400`, `404`, `409` |
| `DELETE` | `/api/modules/:id` | Param: `id` | `204 No Content` | `400`, `404` |
| `GET` | `/api/assignments` | Query: `search`, `moduleId`, `priority`, `completed`, `deadline`, `sortBy`, `order`, `page`, `limit` | `200 OK` `{ data: Assignment[], pagination }` | `400` (invalid query) |
| `GET` | `/api/assignments/:id` | Param: `id` | `200 OK` `{ data: Assignment }` | `400`, `404` |
| `POST` | `/api/assignments` | Body: `{ title, moduleId, type, priority, dueDate, completed?, notes? }` | `201 Created` `{ data: Assignment }` | `400` |
| `PUT` | `/api/assignments/:id` | Param: `id`, Body: partial assignment | `200 OK` `{ data: Assignment }` | `400`, `404` |
| `PATCH` | `/api/assignments/:id/toggle` | Param: `id` | `200 OK` `{ data: Assignment }` (updates linked revision sessions in a transaction) | `400`, `404` |
| `DELETE` | `/api/assignments/:id` | Param: `id` | `204 No Content` | `400`, `404` |
| `GET` | `/api/revision-sessions` | Query: `moduleId`, `assignmentId`, `completed`, `page`, `limit` | `200 OK` `{ data: RevisionSession[], pagination }` | `400` |
| `GET` | `/api/revision-sessions/:id` | Param: `id` | `200 OK` `{ data: RevisionSession }` | `400`, `404` |
| `POST` | `/api/revision-sessions` | Body: `{ topic, moduleId, assignmentId?, scheduledDate, durationMinutes?, completed?, notes? }` | `201 Created` `{ data: RevisionSession }` | `400` |
| `PUT` | `/api/revision-sessions/:id` | Param: `id`, Body: partial session | `200 OK` `{ data: RevisionSession }` | `400`, `404` |
| `PATCH` | `/api/revision-sessions/:id/toggle` | Param: `id` | `200 OK` `{ data: RevisionSession }` | `400`, `404` |
| `DELETE` | `/api/revision-sessions/:id` | Param: `id` | `204 No Content` | `400`, `404` |
| `GET` | `/api/dashboard/summary` | — | `200 OK` summary KPIs & module progress | `500` |
| `POST` | `/api/dashboard/reset-demo` | — | `200 OK` restored demo dataset | `500` |
| `DELETE` | `/api/dashboard/clear-all` | — | `200 OK` cleared database | `500` |