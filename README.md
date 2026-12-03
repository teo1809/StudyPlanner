# Study Planner

A personal academic dashboard built with React, Vite, React Router, and Material UI that helps university students organise modules, assignments, revision sessions, and deadlines in one local workspace.

## Purpose & Scope

Students often track coursework deadlines, revision tasks, and module progress across scattered notes. **Study Planner** provides a focused, single-user academic planner running entirely in the browser with no external backend or authentication required. Sample academic data is loaded on first launch so the interface can be explored immediately, while all user changes persist automatically in `localStorage`.

## Main Features

- **Dashboard (`/`)**: Displays overall completion progress, summary counters (*Overdue*, *Due Soon*, *Upcoming*, *Completed*), and quick actions for tasks due within the next 7 days.
- **Assignments & Revision (`/assignments`)**: Create, edit, complete, and delete tasks via a validated controlled form; filter work by search text, module, priority, completion state, or deadline status.
- **Modules (`/modules`)**: Manage university courses with module codes, credit values, custom badge colours, and per-module completion progress bars.
- **Settings (`/settings`)**: Switch between Light and Dark themes, inspect local storage counts, restore the initial sample dataset, or clear all data to test empty states.
- **404 Not Found (`*`)**: Helpful fallback page with navigation back to the Dashboard.

## Tech Stack & Architecture

- **React 19 + Vite**: Component-based UI with fast local development and production bundling.
- **React Router (`react-router-dom`)**: Client-side routing across 5 routes (`/` , `/assignments`, `/modules`, `/settings`, and `*`).
- **Material UI (`@mui/material`)**: Responsive layout with persistent desktop drawer, mobile navigation drawer, accessible labels, and dynamic light/dark theme.
- **State Management**: `useReducer` + React Context (`StudyContext`) paired with a reusable `useLocalStorage` custom Hook for immutable updates and persistence.

## Data Source
- Starter Seed Data (src/data/seedData.js): Provides initial Year 3 modules and sample assignments/revision tasks with dates calculated relative to the current date.

- Browser Persistence (localStorage): All modules, tasks, and theme preferences are stored under the key study_planner_data_v1.

## Known Limitations
- Single-device storage: Because data is saved in localStorage, tasks do not sync across different browsers or devices unless exported/recreated manually.

- No calendar file export or notifications: Deadlines are highlighted visually inside the app (Overdue / Due Soon), without external .ics export or push notifications.

- Cascading module deletion: Deleting a module permanently removes all assignments linked to that module (after a confirmation prompt).

## Setup Instructions

1. Clone the repository and open the project folder:
   git clone <your-repository-url>
   cd StudyPlanner

2. Install dependencies:
   npm install

3. Start the development server:
   npm run dev

4. Open the local URL shown in the terminal (usually http://localhost:5173).

## Available Scripts

- `npm run dev` — Starts the Vite development server with hot module replacement.
- `npm run build` — Creates an optimised production bundle in `dist/`.
- `npm run preview` — Serves the production build locally for final verification.
- `npm run lint` — Runs ESLint across the codebase to catch syntax and React Hook issues.