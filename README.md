# TaskFlow — MERN Stack To-Do List Application

A full-stack To-Do List application built with **MongoDB**, **Express.js**, **React.js (Vite)**, and **Node.js**. It features JWT authentication, per-user task ownership, status workflows (`Pending`, `In-Progress`, `Completed`), server-side validation, centralized JSON error handling, filtering, sorting, and pagination.

## Project Structure

```
.
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   └── useTasks.js
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── taskService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   └── taskController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── errorMiddleware.js
    │   └── validateMiddleware.js
    ├── models/
    │   ├── Task.js
    │   └── User.js
    ├── routes/
    │   ├── authRoutes.js
    │   └── taskRoutes.js
    ├── utils/
    │   ├── AppError.js
    │   ├── generateToken.js
    │   └── seed.js
    ├── .env.example
    ├── package.json
    └── server.js
```

## Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB (local MongoDB instance or MongoDB Atlas connection string)

## Setup Instructions

### 1. Configure the Backend (`/server`)

```bash
cd server
npm install
```

Create a `.env` file in `server/` based on `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/todo_mern
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Tip:** If you do not have a local MongoDB daemon installed, set `USE_MEMORY_DB=true` in `server/.env` to launch an ephemeral in-memory MongoDB instance automatically.

### 2. Seed Sample Data (Optional)

```bash
cd server
npm run seed
```

This creates two sample accounts with pre-populated tasks:
- **Demo User**: `demo@example.com` / `Password123!` (10 tasks)
- **Alex Rivera**: `alex@example.com` / `Password123!` (2 tasks)

### 3. Configure the Frontend (`/client`)

```bash
cd client
npm install
```

Create a `.env` file in `client/` based on `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

Start the backend server (from `/server`):

```bash
npm run dev
```

Start the frontend development server (from `/client`):

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

### Health
- `GET /api/health` — Check API availability

### Authentication
- `POST /api/auth/register` — Register a new user (`name`, `email`, `password`)
- `POST /api/auth/login` — Authenticate and receive a JWT (`email`, `password`)
- `GET /api/auth/me` — Get the currently authenticated user profile *(Protected)*

### Tasks *(All Protected — require `Authorization: Bearer <token>`)*
- `GET /api/tasks` — List logged-in user's tasks with query options:
  - `status`: `All` | `Pending` | `In-Progress` | `Completed`
  - `sortBy`: `createdAt` | `dueDate` | `title` | `status`
  - `order`: `asc` | `desc`
  - `page`: page number (default `1`)
  - `limit`: items per page, `1`–`50` (default `6`)
- `GET /api/tasks/:id` — Retrieve a single task owned by the logged-in user
- `POST /api/tasks` — Create a task (`title`, `description`, `status`, `dueDate`)
- `PUT /api/tasks/:id` — Update a task owned by the logged-in user
- `DELETE /api/tasks/:id` — Delete a task owned by the logged-in user
