# RunTrack

RunTrack is a full-stack run tracking CRUD app built with React, Express, and Supabase.
https://cmp343final-client-new.vercel.app/

## Features

- Email/password signup and login (Supabase free auth)
- Protected HTTP API in Express
- Create, list, and delete runs
- Animated stick-figure landing and transition before the tracker dashboard
- Vercel-ready client and server structure

## Tech Stack

- Frontend: React + Vite
- Backend: Express.js
- Database/Auth: Supabase

## Project Structure

- `client/` React frontend
- `server/` Express backend
- `supabase/schema.sql` SQL for runs table + RLS policies

## 1. Supabase Setup

1. Create a Supabase project.
2. In SQL editor, run `supabase/schema.sql`.
3. In Authentication settings:
   - Enable Email provider.
   - Disable email confirmation if you want immediate login in local testing.
4. Copy project URL, anon key, and service role key.

## 2. Environment Variables

Copy `.env.example` to `.env` in the repo root and set:

- `PORT=4000`
- `CLIENT_ORIGIN=http://localhost:5173`
- `SUPABASE_URL=...`
- `SUPABASE_ANON_KEY=...`
- `SUPABASE_SERVICE_ROLE_KEY=...`
- `VITE_SUPABASE_URL=...`
- `VITE_SUPABASE_ANON_KEY=...`
- `VITE_API_BASE_URL=http://localhost:4000/api`

You can also place client-only vars in `client/.env` from `client/.env.example`.

## 3. Install and Run

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000/api/health`

## API Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `POST /api/auth/logout`
- `GET /api/runs` (Bearer token)
- `POST /api/runs` (Bearer token)
- `DELETE /api/runs/:id` (Bearer token)

## Vercel Deployment Notes

### Frontend

Deploy `client/` as a Vite project. Set client env vars:

- `VITE_API_BASE_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Backend

Deploy `server/` as a separate Vercel project.

- Entry is `server/api/index.js`
- Routing is configured in `server/vercel.json`
- Set server env vars:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `CLIENT_ORIGIN`

Use the deployed backend URL as `VITE_API_BASE_URL` in the frontend deployment.
