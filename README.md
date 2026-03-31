# TaskFlow

TaskFlow is a personal task management web application with a NestJS + Prisma backend and a React SPA frontend.

## Tech Stack
- Backend: NestJS, Prisma, PostgreSQL, JWT auth, Jest
- Frontend: React, Vite, React Query, Axios, TailwindCSS, shadcn/ui + Radix UI, Sonner, Vitest

## Project Structure
- `backend` - REST API, auth, categories, tasks, Prisma schema, backend tests
- `frontend` - SPA interface, routing, auth/session handling, categories/tasks UI, frontend tests

## Environment Setup

### Backend
Create `backend/.env` based on `backend/.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow?schema=public"
PORT=3001
JWT_ACCESS_SECRET="taskflow-access-secret"
JWT_REFRESH_SECRET="taskflow-refresh-secret"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

### Frontend
Create `frontend/.env` based on `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:3001/api
```

## Install Dependencies

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

## Prisma
Generate Prisma client:

```bash
cd backend
npx prisma generate
```

Create and apply the initial migration after PostgreSQL is available:

```bash
cd backend
npx prisma migrate dev --name init
```

## Run In Development

Backend:

```bash
cd backend
npm run start:dev
```

Frontend:

```bash
cd frontend
npm run dev
```

## Validation Commands

Backend:

```bash
cd backend
npm run typecheck
npm run lint
npm test
```

Frontend:

```bash
cd frontend
npm run typecheck
npm run lint
npm test
```

## Current MVP Scope
- Register, login, logout, refresh token flow, current-user bootstrap
- User-isolated categories CRUD
- User-isolated tasks CRUD
- Task status, priority, optional date-only deadline, optional category
- Task filtering by status/category
- Task sorting by created date or deadline
- Task pagination
- Responsive SPA screens for auth, categories, and tasks
- Updated light productivity UI with shared design tokens, dialogs, dropdown actions, toast feedback, and mobile navigation

## Notes
- Access and refresh tokens are stored in `localStorage` per the current project requirements.
- Refresh flow is handled through the shared Axios client.
- Deleting a category preserves tasks and clears their `categoryId`.
- Frontend UI text is currently localized in Russian.

## Additional Documentation
- See [`PROJECT_DOCUMENTATION.md`](./PROJECT_DOCUMENTATION.md) for architecture, PlantUML diagrams, development process, Git workflow, coding conventions, tracker workflow, and testing details.
