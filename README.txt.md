# Team Task Manager

## Description
A full-stack web application designed for teams to seamlessly manage projects, assign tasks, and track progress. The application features a clean, responsive UI and a robust API with Role-Based Access Control (Admin and Member).

## Features
- **Secure Authentication:** User signup and login with JWT token authentication.
- **Role-Based Access Control:** 
  - **Admins** can create projects, add members, assign tasks, and update any task.
  - **Members** can view their assigned projects and update the statuses of their own tasks.
- **Project Management:** Create and organize workspaces for your team.
- **Task Tracking:** Interactive task table with dynamic status dropdowns and overdue highlighting.
- **Dashboard:** At-a-glance metrics for total, completed, pending, and overdue tasks.

## Tech Stack
- **Frontend:** HTML, Tailwind CSS (via CDN), Vanilla JavaScript.
- **Backend:** Node.js, Express.js.
- **Database:** SQLite (Zero configuration needed) via Sequelize ORM.
- **Security:** bcryptjs for password hashing, jsonwebtoken for API protection.

## How to Run

### Backend
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env` and configure your settings.
4. Start the server (development mode):
   ```bash
   npm run dev
   ```
   *(A `database.sqlite` file will automatically be created on the first run!)*

### Frontend
1. Navigate to the `frontend` folder.
2. Open `index.html` in your browser. For the best experience, use a local server like the **Live Server** extension in VS Code.

## API Endpoints

### Auth Endpoints
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Authenticate user & receive JWT token

### Project Endpoints
- `POST /api/projects` - Create a project *(Admin only)*
- `GET /api/projects` - Get all projects you are a member of
- `PUT /api/projects/:id/members` - Update members of a project *(Admin only)*

### Task Endpoints
- `POST /api/tasks` - Create a task *(Admin only)*
- `GET /api/tasks` - Get tasks (Supports `?page`, `?limit`, `?projectId`, `?status` queries)
- `PUT /api/tasks/:id` - Update a task's status or details

## Screenshots
*(Add your screenshots here)*
- Login Screen
- Dashboard View
- Project Management
- Task Tracking
