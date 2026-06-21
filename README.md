# TaskFlow

Full-stack task management & collaboration platform with a RESTful API for task
creation, status updates, priority management, and role-based access control.

**Stack:** React.js (Vite) · Node.js · Express.js · MongoDB · JWT auth

## Features

- **Auth:** Register/login with JWT access tokens (15 min) + httpOnly refresh
  tokens (7 days, rotated on use). First registered user becomes admin.
- **RBAC:** Two roles — `admin` (manage all tasks, manage team members and
  roles) and `member` (manage tasks they created or are assigned to).
- **Tasks:** Create, edit, archive, search/filter, comment, and track an
  activity log per task.
- **Status workflow:** `todo → in_progress → in_review → done`, drag-and-drop
  Kanban board.
- **Priority management:** `low / medium / high / urgent`, with full history
  tracked in the activity log.
- **Dashboard stats:** totals, by-status, by-priority, overdue count.
- **Responsive UI:** Kanban board, list view, task drawer with comments +
  activity, admin team management screen.

## Project structure

```
taskflow/
├── backend/         Express + MongoDB REST API
│   ├── config/       DB connection
│   ├── controllers/  Route handlers (auth, tasks, users)
│   ├── middleware/   JWT auth, RBAC, error handling
│   ├── models/       Mongoose schemas (User, Task)
│   ├── routes/       Express routers
│   ├── utils/        Token helpers
│   └── server.js
└── frontend/         React + Vite + Tailwind SPA
    └── src/
        ├── api/        Axios client + endpoint wrappers
        ├── components/ Reusable UI (board, cards, modal, drawer)
        ├── context/    Auth context (token refresh, session)
        └── pages/      Login, Register, Board, My Tasks, Team
```

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env   # then fill in real secrets
npm install
npm run dev             # nodemon, http://localhost:5000
```

You need a running MongoDB instance — either local (`mongod`) or a connection
string from MongoDB Atlas, set as `MONGO_URI` in `.env`.

Generate strong secrets for `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`, e.g.:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env    # points at the backend API URL
npm install
npm run dev              # http://localhost:5173
```

### 3. Try it out

1. Open `http://localhost:5173/register` and create an account — this first
   user is automatically made `admin`.
2. Create a task, drag it across the board, assign teammates, comment.
3. Register a second account to see member-level access (only their own /
   assigned tasks), then promote them from `/team` as the admin.

## API overview

| Method | Endpoint                     | Description                          | Access          |
|--------|-------------------------------|---------------------------------------|-----------------|
| POST   | `/api/auth/register`          | Create account                        | Public          |
| POST   | `/api/auth/login`             | Login, returns access token + cookie  | Public          |
| POST   | `/api/auth/refresh`           | Rotate refresh token, new access token| Public (cookie) |
| POST   | `/api/auth/logout`            | Clear refresh token                   | Private         |
| GET    | `/api/auth/me`                | Current user                          | Private         |
| GET    | `/api/tasks`                  | List tasks (filter/search/paginate)   | Private         |
| POST   | `/api/tasks`                  | Create task                           | Private         |
| GET    | `/api/tasks/:id`               | Task detail                           | Private (scoped)|
| PUT    | `/api/tasks/:id`               | Update task fields                    | Owner/Admin     |
| PATCH  | `/api/tasks/:id/status`        | Update status                         | Owner/Assignee/Admin |
| PATCH  | `/api/tasks/:id/priority`      | Update priority                       | Owner/Assignee/Admin |
| POST   | `/api/tasks/:id/comments`      | Add comment                           | Owner/Assignee/Admin |
| DELETE | `/api/tasks/:id`               | Archive task                          | Owner/Admin     |
| GET    | `/api/tasks/stats/summary`     | Dashboard stats                       | Private (scoped)|
| GET    | `/api/users`                   | List active users                     | Private         |
| PATCH  | `/api/users/:id/role`          | Change a user's role                  | Admin           |
| PATCH  | `/api/users/:id/status`        | Activate/deactivate a user            | Admin           |

## Notes on scalability

- MongoDB indexes on `status`, `priority`, and a text index across
  `title`/`description`/`tags` for fast filtering and search.
- Pagination on the task list endpoint (`page`, `limit`, capped at 100).
- Refresh tokens are stored hashed and rotated on every use to limit replay
  risk; access tokens are short-lived and never persisted client-side beyond
  memory.
- Rate limiting on `/api/auth/login` and `/api/auth/register`.
