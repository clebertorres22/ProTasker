# Task Management App

## Goal
Build a premium, desktop-first Task Management dashboard with separated React frontend, Express.js backend, and SQLite database featuring classic authentication, task categorization (priority, tags, folders), and a visual overview of daily progress.

## Tasks
- [x] Task 1: Initialize Backend → Verify: `cd backend && npm start` runs Express server on port 3001
- [x] Task 2: Setup SQLite & Schemas (Users, Tasks, Categories, Tags) → Verify: Database file is created and tables exist
- [x] Task 3: Create Auth System (Register/Login JWT) → Verify: POST `/api/auth/register` and `/login` return valid JWT tokens
- [x] Task 4: Create Task Endpoints (CRUD + Dashboard Stats) → Verify: GET `/api/tasks/dashboard` returns total, done today, and overdue stats
- [x] Task 5: Initialize Frontend (React + Vite + TailwindCSS) → Verify: `cd frontend && npm run dev` starts dev server on port 5173
- [x] Task 6: Build Basic UI Layout & Theme (Sidebar, Topbar) → Verify: Visual check of the desktop-first dashboard layout
- [x] Task 7: Implement Login & Register Pages → Verify: User can log in and token is saved in localStorage
- [x] Task 8: Build Dashboard Overview Cards & Task List → Verify: Dashboard shows correct stats and lists tasks fetched from API
- [x] Task 9: Implement Task Creation Form (Title, Desc, Date, Priority, Tags) → Verify: Submitting the form successfully creates a task in the backend

## Done When
- [x] Backend serves protected routes and calculates dashboard stats correctly.
- [x] Frontend displays a beautiful, premium dashboard with fully working task management.
- [x] User can authenticate, create tasks with details, and view them categorized.
