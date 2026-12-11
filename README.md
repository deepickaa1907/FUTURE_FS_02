# Mini CRM

Starter scaffold for a React/Vite frontend and an Express/MongoDB API.

## Requirements

- Node.js 20 or newer
- MongoDB running locally or a MongoDB connection URI

## Setup

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`,
   `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
2. Install and start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. In a separate terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

The Vite development server proxies `/api` requests to
`http://localhost:5000`. The API health check is available at
`http://localhost:5000/api/health`.

## Seed an administrator

With the backend environment configured, run `npm run seed` from `backend/`.
The operation creates the configured admin account only if it does not already
exist.

## API

- `POST /api/auth/register` — create an admin account (`name`, `email`,
  `password`).
- `POST /api/auth/login` — authenticate an admin (`email`, `password`).

Both successful authentication endpoints return a bearer token and public
admin details. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the scaffold
overview. `PRD.txt` is a placeholder until the approved requirements document
is supplied.
