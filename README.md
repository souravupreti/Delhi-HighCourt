# Delhi High Court — Internal Work & Attendance Registry

A full-stack internal operations portal built for **Delhi High Court** staff, interns, and branch administrators to coordinate court tasks, log daily work hours, and manage branch directories in real time.

---

## Table of Contents

- [Overview & Features](#overview--features)
- [Screenshots](#screenshots)
- [System Architecture](#system-architecture)
- [Authentication & Request Flow](#authentication--request-flow)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Environment Variables](#environment-variables)
- [Local Setup & Deployment](#local-setup--deployment)

---

## Overview & Features

### Role-Based Portal (`admin` & `employee`)
- **Admin Oversight**: Create and assign tasks with priority and deadlines, hold-to-delete tasks, view and filter all staff daily logs, create staff/intern accounts, and activate/deactivate users.
- **Staff / Intern Workspace**: View assigned tasks, update task status (`Pending` → `In Progress` → `Completed`), log daily attendance hours (`0.5`–`24` hrs) with work summaries, and review personal log history.

### Core Modules
- **Landing & Auth (`/welcome`, `/login`)**: Registry overview with interactive WebGL cursor ribbons, branch showcase cards, and JWT-authenticated sign-in.
- **Operations Dashboard (`/`)**: Live KPI cards (`Pending Tasks`, `In Progress`, `Completed`, `Today's Hours` / `Active Staff`), overall task completion bar, and clickable recent tasks list.
- **Court Tasks (`/tasks`)**: Multi-step task assignment modal (`Stepper`), `AnimatedList` task queue, full task detail modal on click, inline status updates, and `HoldButton` delete confirmation for admins.
- **Daily Work Logs (`/logs`)**: Multi-step daily work entry modal (one upserted log per user per date), date and employee filter bar, `AnimatedList` entries, and full log detail modal on click.
- **Staff Directory (`/users`)**: Admin-only employee and intern directory with role badges, active/deactivated status toggles, and multi-step onboarding modal.

### Interactive UI Layer
- Full-screen WebGL cursor-tracking `Ribbons` background shared across all routes (`Landing`, `Login`, and `Layout`).
- Custom dark-mode motion components: `CardNav` (expandable glass navigation bar), `AnimatedList`, `BorderGlow`, `SpotlightCard`, `PixelCard`, `HoloCard`, `SpecularButton`, `Stepper`, `HoldButton`, and `LatticeLoader`.

---

## Screenshots

> Add your captured PNG screenshots under `docs/screenshots/` to display them automatically on GitHub.

| Landing Page (`/welcome`) | Staff Login (`/login`) |
| :---: | :---: |
| ![Landing Page](docs/screenshots/landing.png) | ![Login Page](docs/screenshots/login.png) |

| Operations Dashboard (`/`) | Court Tasks (`/tasks`) |
| :---: | :---: |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Court Tasks](docs/screenshots/tasks.png) |

| Daily Work Logs (`/logs`) | Staff Directory (`/users`) |
| :---: | :---: |
| ![Daily Work Logs](docs/screenshots/daily-logs.png) | ![Staff Directory](docs/screenshots/users.png) |

---

## System Architecture

```mermaid
flowchart TD
    User["Court Staff / Admin Browser"] --> Client["React 19 + Vite SPA (dhc-tracker-client)"]

    subgraph Frontend["Frontend Architecture"]
        Client --> Router["React Router v7 (/welcome, /login, /, /tasks, /logs, /users)"]
        Router --> AuthCtx["AuthContext (JWT + User State in localStorage)"]
        Router --> Layout["Layout Shell (CardNav + Ribbons Background + Outlet)"]
        Layout --> Pages["Pages (Dashboard, Tasks, DailyLogs, Users)"]
        Pages --> Axios["Axios Client (VITE_API_URL + Bearer Interceptor)"]
    end

    Axios -->|HTTPS / REST JSON| Server["Express 5 API Server (dhc-tracker-server)"]

    subgraph Backend["Backend Architecture"]
        Server --> Security["Helmet + Env-Driven CORS (CLIENT_URL)"]
        Security --> Routes["REST Routes (/api/auth, /api/users, /api/tasks, /api/logs)"]
        Routes --> MW["JWT Middleware (protect, adminOnly)"]
        MW --> Controllers["Controllers (auth, user, task, log)"]
        Controllers --> Mongoose["Mongoose ODM"]
    end

    Mongoose --> DB[("MongoDB Atlas / MongoDB")]
```

---

## Authentication & Request Flow

```mermaid
sequenceDiagram
    participant C as React Client
    participant A as Axios Interceptor
    participant S as Express API
    participant M as Auth Middleware
    participant DB as MongoDB

    C->>S: POST /api/auth/login (email, password)
    S->>DB: Find active User & verify bcrypt hash
    DB-->>S: User document
    S-->>C: 200 OK { token (HS256 JWT), user }
    C->>C: Store dhc_token & dhc_user in localStorage

    C->>A: Protected API call (e.g. GET /api/tasks)
    A->>S: Attach Authorization: Bearer <token>
    S->>M: Verify JWT & check user.isActive
    M-->>S: Attach req.user
    S->>DB: Query scoped by role (admin: all, employee: own)
    DB-->>S: Records
    S-->>C: 200 OK JSON
```

---

## Database Schema

### `User` (`models/User.js`)
| Field | Type | Notes |
| --- | --- | --- |
| `name` | `String` | Required, trimmed |
| `email` | `String` | Required, unique, lowercase |
| `password` | `String` | Required, min 6 chars, hashed via `bcryptjs`, `select: false` |
| `role` | `String` | `'admin'` \| `'employee'` (default `'employee'`) |
| `department` | `String` | Default `'General Registry'` |
| `isActive` | `Boolean` | Default `true` (inactive users are blocked at login and JWT check) |

### `Task` (`models/Task.js`)
| Field | Type | Notes |
| --- | --- | --- |
| `title` | `String` | Required, trimmed |
| `description` | `String` | Optional, trimmed |
| `assignedTo` | `ObjectId` | Ref `'User'`, required |
| `assignedBy` | `ObjectId` | Ref `'User'`, required |
| `priority` | `String` | `'Low'` \| `'Medium'` \| `'High'` (default `'Medium'`) |
| `status` | `String` | `'Pending'` \| `'In Progress'` \| `'Completed'` (default `'Pending'`) |
| `dueDate` | `Date` | Optional |

### `DailyLog` (`models/DailyLog.js`)
| Field | Type | Notes |
| --- | --- | --- |
| `user` | `ObjectId` | Ref `'User'`, required |
| `date` | `String` | Required, `YYYY-MM-DD` format |
| `hoursWorked` | `Number` | Required, `0.5` to `24` |
| `notes` | `String` | Required, trimmed |
| **Index** | `{ user: 1, date: 1 }` | Unique compound index (one log per user per date via upsert) |

---

## API Reference

Base prefix: `/api`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check (`{ status: 'OK' }`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + profile |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user profile |
| `GET` | `/api/users` | Admin | List all staff/intern accounts |
| `POST` | `/api/users` | Admin | Register a new staff/intern account |
| `PUT` | `/api/users/:id` | Admin | Update user details or `isActive` status |
| `GET` | `/api/tasks` | Protected | List all tasks (Admin) or own assigned tasks (Employee) |
| `POST` | `/api/tasks` | Admin | Create and assign a new task |
| `PATCH` | `/api/tasks/:id/status` | Protected | Update task status (Admin or assigned user) |
| `DELETE` | `/api/tasks/:id` | Admin | Delete a task |
| `GET` | `/api/logs` | Protected | List logs with optional `?date=YYYY-MM-DD` and `?userId=` |
| `POST` | `/api/logs` | Protected | Create or update log for `{ date, hoursWorked, notes }` |

---

## Project Structure

```text
Delhi High Court/
├── dhc-tracker-client/              # React + Vite frontend
│   ├── src/
│   │   ├── api/axios.js             # Axios instance (VITE_API_URL + JWT interceptors)
│   │   ├── components/              # Layout, CardNav, Ribbons, AnimatedList, BorderGlow,
│   │   │                            # SpotlightCard, PixelCard, HoloCard, SpecularButton,
│   │   │                            # Stepper, HoldButton, LatticeLoader, TextType, etc.
│   │   ├── context/AuthContext.jsx  # Authentication state & login/logout helpers
│   │   ├── pages/                   # Landing, Login, Dashboard, Tasks, DailyLogs, Users
│   │   ├── App.jsx                  # Route definitions & ProtectedRoute guards
│   │   └── index.css                # Tailwind CSS v4 + dark color-scheme rules
│   └── package.json
│
└── dhc-tracker-server/              # Express + MongoDB backend
    ├── config/db.js                 # Mongoose connection setup
    ├── controllers/                 # authController, userController, taskController, logController
    ├── middleware/authMiddleware.js # JWT verification (protect) & RBAC (adminOnly)
    ├── models/                      # User, Task, DailyLog schemas
    ├── routes/                      # authRoutes, userRoutes, taskRoutes, logRoutes
    ├── seed.js                      # Seeds sample admin & employee accounts
    ├── server.js                    # Express app entry point (Helmet, env CORS, routes)
    └── package.json
```

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Framer Motion / Motion, GSAP, Lucide React, Hugeicons, React Hot Toast, WebGL2 (`Ribbons`)
- **Backend**: Node.js, Express 5, MongoDB & Mongoose 9, JSON Web Tokens (`HS256`), `bcryptjs`, Helmet, CORS, `dotenv`

---

## Environment Variables

### Backend (`dhc-tracker-server/.env`)
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```
> `CLIENT_URL` accepts a single URL or comma-separated origins for CORS in production (for example, `https://your-frontend.vercel.app`).

### Frontend (`dhc-tracker-client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Local Setup & Deployment

### 1. Install Dependencies
```bash
# Backend
cd dhc-tracker-server
npm install

# Frontend
cd ../dhc-tracker-client
npm install
```

### 2. Seed Sample Users (Optional)
```bash
cd dhc-tracker-server
node seed.js
```
This seeds two demo accounts (see `dhc-tracker-server/seed.js`):
- **Admin**: `admin@delhihighcourt.nic.in` / `Password@123`
- **Employee**: `rohan@delhihighcourt.nic.in` / `Password@123`

### 3. Run in Development
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd dhc-tracker-server
npm start

# Terminal 2 — Frontend (http://localhost:5173)
cd dhc-tracker-client
npm run dev
```

### 4. Production Build & Deployment
- **Frontend**: Set `VITE_API_URL` to your deployed backend `/api` URL and run `npm run build` inside `dhc-tracker-client/`.
- **Backend**: Set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, and `CLIENT_URL` (your deployed frontend URL) and run `npm start` inside `dhc-tracker-server/`.

