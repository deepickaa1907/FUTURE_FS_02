# Mini CRM Architecture

> This is a scaffold-level architecture based on the requested file tree. Replace
> or amend it when the approved architecture document is available.

## Components

- **Frontend:** React application built and served by Vite from `frontend/`.
- **API:** Express application in `backend/`, with `/api/auth` routes and a
  health endpoint at `/api/health`.
- **Persistence:** MongoDB accessed through Mongoose. Schema definitions live in
  `database/mongodb/schemas/` and are re-exported by the backend model registry.

## Request flow

The browser sends API requests to `/api`. During local development, Vite proxies
these requests to the backend on port 5000. The backend validates auth request
bodies, hashes passwords before storing them, and signs JWTs for successful
registration and login.

## Data model

- `Admin` stores a unique email, display name, and password hash.
- `Lead` stores customer/contact details, a CRM status, and its owning admin.
- `Note` stores a note associated with a lead and the admin who wrote it.

## Local configuration

Copy `backend/.env.example` to `backend/.env` and set a MongoDB URI and a
random JWT secret of at least 32 characters. Copy `frontend/.env.example` to
`frontend/.env` if the frontend API base URL needs to be overridden. Never
commit local `.env` files.

## Planned extension points

The empty frontend `src/api/`, `src/components/`, and `src/pages/` directories
are reserved for subsequent implementation steps. The initial backend exposes
authentication only; lead and note endpoints, authorization policies, and
product-specific behavior remain to be specified.
