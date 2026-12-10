<div align="center">

<img src="public/favicon.svg" width="72" alt="TaskFlow logo" />

# TaskFlow

Live: [https://task-flow-seven-iota.vercel.app/](https://task-flow-seven-iota.vercel.app/)

**A project management dashboard for small teams — tasks, filters, analytics, done right.**

![React](https://img.shields.io/badge/React-18-2f6f5e?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-2f6f5e?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-2f6f5e?style=flat-square&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-new--york-2f6f5e?style=flat-square)
![WCAG](https://img.shields.io/badge/WCAG-2.1%20AA-d6962a?style=flat-square)

</div>

---

## Overview

TaskFlow is a SaaS-style dashboard where a team can sign in, create and track tasks, slice them with search and filters, and see how work is moving through the pipeline. It talks to a REST API, handles slow and failed requests gracefully, and works with a keyboard alone.

## Features

| | |
|---|---|
| **Auth** | Login, signup, persisted session, protected and guest-only routes, redirect back after login |
| **Tasks** | Create, edit and delete with validated forms and a confirm step before deleting |
| **Finding work** | Debounced search, status and priority filters, four sort orders, server-side pagination |
| **Analytics** | Workload per person, priority split, pipeline bar, overdue count |
| **Theming** | Light and dark mode, follows the OS on first visit, remembered afterwards |
| **Responsive** | Sidebar on desktop, compact top nav on mobile, tables scroll inside their own container |
| **API states** | Skeleton loaders, inline error panels with retry, toasts for mutations, timeouts handled |

## Accessibility

Built against WCAG 2.1 AA:

- Skip link to main content, landmark regions and labelled navigation
- Every input has a real `<label>`; errors are linked with `aria-describedby` and `aria-invalid`
- First invalid field receives focus on submit
- Visible focus rings on every interactive element
- Icon-only buttons carry descriptive `aria-label`s ("Edit Fix invoice rounding bug")
- Charts expose their data through `role="img"` and a text summary
- Pagination status is announced via `aria-live`
- `prefers-reduced-motion` is respected

### Keyboard shortcuts

| Key | Action |
|---|---|
| `N` | New task |
| `/` | Focus search |
| `Esc` | Close dialog |
| `Tab` / `Shift+Tab` | Move through controls |

## Tech stack

| Layer | Choice |
|---|---|
| UI | React 18, shadcn/ui (Radix primitives), Tailwind CSS 4, lucide-react |
| Routing | React Router 6 with layout routes |
| Data | Axios instance with auth interceptor, json-server as REST backend |
| Charts | Recharts |
| Feedback | Sonner toasts |
| Tooling | Vite 6, concurrently |

## Architecture

```mermaid
flowchart LR
  subgraph Client
    R[Router] --> G{Protected?}
    G -- no session --> L[Login / Signup]
    G -- session --> Lay[Layout]
    Lay --> T[Tasks page]
    Lay --> A[Analytics page]
    T & A --> S[taskApi service]
    L --> Ctx[AuthContext]
    S --> X[Axios instance]
    Ctx --> X
  end
  X -- REST + Bearer token --> API[(json-server<br/>db.json)]
```

Pages never call Axios directly. They go through a small service layer (`lib/tasks.js`), so swapping json-server for a real backend means changing one base URL and, at most, one file.

## Project structure

```
taskflow/
├── db.json                 seed data for the mock API
├── src/
│   ├── components/         Layout, TaskDialog, Field, AuthShell
│   │   └── ui/             shadcn/ui components (generated)
│   ├── context/            AuthContext, ThemeContext
│   ├── hooks/              useDebounce, useHotkey
│   ├── lib/                api client, task service, constants
│   ├── pages/              Login, Signup, Tasks, Analytics
│   ├── App.jsx             route tree
│   └── index.css           design tokens for light and dark
└── vite.config.js
```

## Getting started

```bash
git clone https://github.com/<your-username>/taskflow.git
cd taskflow
npm install
npm run ui
cp .env.example .env
npm run dev
```

`npm run ui` pulls the shadcn/ui components into `src/components/ui`. `npm run dev` starts the app on **http://localhost:5173** and the API on **http://localhost:4000** together.

**Demo account:** `demo@taskflow.dev` / `demo1234`

## API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/tasks?_page=1&_limit=8&q=&status=&priority=&_sort=&_order=` | Paginated, filtered list (total in `X-Total-Count`) |
| `GET` | `/tasks` | All tasks, used by analytics |
| `POST` | `/tasks` | Create |
| `PATCH` | `/tasks/:id` | Update |
| `DELETE` | `/tasks/:id` | Delete |
| `GET` | `/users?email=` | Look up account |
| `POST` | `/users` | Sign up |

The API runs with a 400 ms artificial delay so loading states are visible. Stop the API while the app is open to see the error and retry states.

> Auth here is a mock for demo purposes — passwords are stored in plain text in `db.json`. A production build would use a real backend issuing hashed-password, httpOnly-cookie or JWT sessions.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | App + API together |
| `npm run web` | App only |
| `npm run api` | API only |
| `npm run ui` | Install shadcn/ui components |
| `npm run build` | Production build |

## Git workflow

Branches follow `feature/<name>`, `fix/<name>`. Commits use Conventional Commits:

```
feat(tasks): add priority filter
fix(auth): redirect to original page after login
style(theme): tune dark mode chart colours
```

## Roadmap

- [ ] Projects and team members as first-class entities
- [ ] Drag-and-drop board view
- [ ] Real backend (Express + Postgres) with JWT
- [ ] Unit tests with Vitest and Testing Library, axe checks in CI

## License

MIT
