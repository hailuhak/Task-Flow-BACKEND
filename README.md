# 🚀 TaskFlow API

TaskFlow is a production-ready, secure RESTful API built with **Node.js**, **Express**, **Prisma ORM**, and **PostgreSQL**. It powers project and task management workflows, including multi-tenant workspaces, team roles, task assignments, threaded comments, attachments, notifications, and JWT-based authentication with rotated refresh tokens.

---

## ✨ Features

- **🔐 Robust Security & Auth** — Short-lived JWT access tokens (`15m`), SHA-256 hashed refresh tokens stored in the DB with automatic rotation, and `HttpOnly` / `SameSite=Strict` cookies.
- **🛡️ HTTP Security Middleware** — Configured with `helmet` for secure HTTP headers and `cors` for restricted origin access.
- **🏢 Workspaces & Memberships** — Role-based permissions (`OWNER`, `ADMIN`, `MEMBER`) for workspace isolation.
- **📁 Projects & Tasks** — Nested project organization, task statuses (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`, `CANCELLED`), priority levels (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), assigned users, and due dates.
- **💬 Threaded Comments & Labels** — Workspace-wide custom color labels (`TaskLabel`) and threaded discussions per task.
- **📎 Task Attachments** — Metadata tracking for uploaded documents, files, and design assets (`fileName`, `fileUrl`, `fileType`, `fileSize`).
- **🔔 Notifications** — In-app user notifications with read/unread tracking.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Node.js `crypto`
- **Security**: `helmet`, `cors`, `cookie-parser`

---

## 📁 Project Structure

```
taskflow-api/
├── prisma/
│   └── schema.prisma         # Prisma database schema
├── src/
│   ├── controllers/          # Route controller handlers
│   ├── middleware/           # Auth & error-handling middleware
│   ├── routes/               # Express API routes
│   ├── services/             # Business logic & Prisma queries
│   ├── lib/
│   │   └── prisma.js         # Shared Prisma client instance
│   └── app.js                # Express app configuration
├── .env.example               # Environment variables template
├── server.js                  # HTTP server entry point
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL, installed locally or hosted (Neon, Supabase, Render)

### Installation

1. Clone the repository:

    ```bash
    git clone https://github.com/hailuhak/Task-Flow-BACKEND.git
    cd taskflow-api
    ```

2. Install dependencies:

    ```bash
    npm install
    ```

3. Run database migrations:

    ```bash
    npx prisma migrate dev --name init
    ```

4. Start the development server:

    ```bash
    npm run dev
    ```

The API will be available at `http://localhost:5001`.

---

## 🔌 API Endpoints Summary

### Authentication (`/api/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Log in and receive token + cookie |
| POST | `/api/auth/refresh` | Rotate refresh token & return new access token |
| POST | `/api/auth/logout` | Revoke refresh token & clear cookie |

### Workspaces (`/api/workspaces`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/workspaces` | Create new workspace |
| GET | `/api/workspaces` | Get all user workspaces |
| GET | `/api/workspaces/:id` | Get workspace details |
| POST | `/api/workspaces/:id/members` | Add member to workspace |

### Projects & Tasks (`/api/projects` & `/api/tasks`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/projects` | Create project within workspace |
| GET | `/api/projects/workspace/:workspaceId` | Get workspace projects |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/project/:projectId` | Get project tasks |
| PATCH | `/api/tasks/:id` | Update task status, priority, or assignee |

### Task Attachments (`/api/attachments`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attachments/task/:taskId` | Attach file metadata to task |
| GET | `/api/attachments/task/:taskId` | List task attachments |
| DELETE | `/api/attachments/:attachmentId` | Remove attachment |

---

## 📦 Deployment

The `package.json` includes build commands for deploying on platforms like Render, Railway, or Fly.io:

```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "build": "npx prisma generate && npx prisma migrate deploy"
}
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).