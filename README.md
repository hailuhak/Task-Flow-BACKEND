# 🚀 TaskFlow API

TaskFlow is a production-ready, highly secure RESTful API built with **Node.js**, **Express**, **Prisma ORM**, and **PostgreSQL**. It powers project and task management workflows, including multi-tenant workspaces, team roles, task assignments, threaded comments, attachments, notifications, and JWT-based authentication with rotated refresh tokens.

---

## ✨ Features

- **🔐 Robust Security & Auth**: Short-lived JWT Access Tokens (`15m`), SHA-256 hashed Refresh Tokens stored in DB with automatic token rotation, and `HttpOnly` / `SameSite=Strict` cookies.
- **🛡️ HTTP Security Middleware**: Configured with `helmet` for secure HTTP headers and `cors` for restricted origin access.
- **🏢 Workspaces & Memberships**: Role-based permissions (`OWNER`, `ADMIN`, `MEMBER`) for workspace isolation.
- **📁 Projects & Tasks**: Nested project organization, task statuses (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`, `CANCELLED`), priority levels (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), assigned users, and due dates.
- **💬 Threaded Comments & Labels**: Workspace-wide custom color labels (`TaskLabel`) and threaded discussions per task.
- **📎 Task Attachments**: Metadata tracking for uploaded documents, files, and design assets (`fileName`, `fileUrl`, `fileType`, `fileSize`).
- **🔔 Notifications**: In-app user notifications with read/unread tracking.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Node.js `crypto`
- **Security**: `helmet`, `cors`, `cookie-parser`

---

## 📁 Project Structure
taskFlow-api/
├── prisma/
│   └── schema.prisma         # Prisma Database Schema
├── src/
│   ├── controllers/          # Route controller handlers
│   ├── middleware/           # Auth & Error handling middlewares
│   ├── routes/               # Express API routes
│   ├── services/             # Business logic & Prisma queries
│   ├── lib/
│   │   └── prisma.js         # Shared Prisma Client instance
│   └── app.js                # Express app configuration
├── .env.example              # Environment variables template
├── server.js                 # HTTP server entry point
└── package.json

🚀 Getting StartedPrerequisitesNode.js (v18+)PostgreSQL installed locally or hosted (Neon, Supabase, Render)InstallationClone the repository:Bashgit clone [https://github.com/hailuhak/Task-Flow-BACKEND.git]
cd taskflow-api
Install dependencies:Bashnpm install
Run Database Migrations:Bashnpx prisma migrate dev --name init
Start the Development Server:Bashnpm run dev
The API will be available at http://localhost:5001.🔌 API Endpoints SummaryAuthentication (/api/auth)MethodEndpointDescriptionPOST/api/auth/registerRegister new userPOST/api/auth/loginLogin user & receive token + cookiePOST/api/auth/refreshRotate refresh token & return new access tokenPOST/api/auth/logoutRevoke refresh token & clear cookieWorkspaces (/api/workspaces)MethodEndpointDescriptionPOST/api/workspacesCreate new workspaceGET/api/workspacesGet all user workspacesGET/api/workspaces/:idGet workspace detailsPOST/api/workspaces/:id/membersAdd member to workspaceProjects & Tasks (/api/projects & /api/tasks)MethodEndpointDescriptionPOST/api/projectsCreate project within workspaceGET/api/projects/workspace/:workspaceIdGet workspace projectsPOST/api/tasksCreate taskGET/api/tasks/project/:projectIdGet project tasksPATCH/api/tasks/:idUpdate task status, priority, or assigneeTask Attachments (/api/attachments)MethodEndpointDescriptionPOST/api/attachments/task/:taskIdAttach file metadata to taskGET/api/attachments/task/:taskIdList task attachmentsDELETE/api/attachments/:attachmentIdRemove attachment📦 Deployment ScriptsThe package.json includes build commands for deploying on platforms like Render, Railway, or Fly.io:JSON"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "build": "npx prisma generate && npx prisma migrate deploy"
}
📄 LicenseThis project is open-source and available under the MIT License.
---

To add this file to your repository and push it to GitHub:

```bash
git add README.md
git commit -m "docs: add comprehensive README documentation"
git push origin main