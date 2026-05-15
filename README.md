# Team Task Manager

A modern React task management app built with Vite, TypeScript, Tailwind CSS, and Supabase.

Live deployment: https://team-task-manager-production-9683.up.railway.app/

GitHub repository: https://github.com/bhadoriatanmay-png/Team-Task-manager-

## Overview

This project is a team task manager that includes:

- Authentication and protected routes
- Project and task management
- Kanban task board with drag-and-drop status updates
- Task creation, editing, deletion, and filtering
- User profile support and role-based access
- Supabase backend for database, auth, and storage
- Express server for production deployment

## Features

- Landing page with clear user actions
- Login and signup flows
- Dashboard overview and activity log
- Projects page with project creation and member management
- Task board with priorities, due dates, and search
- Responsive UI with dark mode
- Toast feedback for actions and errors

## Tech Stack

- React 18
- Vite
- TypeScript
- Tailwind CSS
- Supabase
- Express
- Lucide React icons

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/bhadoriatanmay-png/Team-Task-manager-.git
cd Team-Task-manager-
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup environment variables

Copy the example file and provide your Supabase values:

```bash
cp .env.example .env
```

Update `.env` with:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

### 4. Start the app in development mode

```bash
npm run dev
```

Open the local URL shown in your terminal.

## Production Build

Build the app for production:

```bash
npm run build
```

Run the production server locally:

```bash
npm start
```

This uses `server.js` to serve the built `dist/` files and listen on `process.env.PORT`.

## Railway Deployment

To deploy on Railway:

1. Create a Railway project.
2. Connect the GitHub repo: `bhadoriatanmay-png/Team-Task-manager-`.
3. Set the build command to:

```bash
npm install
```

4. Set the start command to:

```bash
npm start
```

5. Add the Supabase environment variables in Railway:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

6. Redeploy the app.

If you see a `502` error, check Railway deploy logs and confirm the environment variables are set correctly.

## Environment Variables

This app requires the following:

- `VITE_SUPABASE_URL` — your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — your Supabase anon/publishable key

## Project Structure

- `src/` — source application code
- `src/pages/` — page components
- `src/components/` — reusable UI components
- `src/contexts/` — React contexts for auth, theme, and toast
- `src/lib/` — Supabase and configuration utilities
- `server.js` — Express static server for production
- `package.json` — scripts and dependencies
- `vite.config.ts` — Vite configuration

## Notes

- `npm start` runs the Express server and serves the production build.
- Railway requires `PORT` binding; `server.js` uses `process.env.PORT`.
- Keep your Supabase environment variables private.

## Support

If you want help improving the app, fixing deployment issues, or adding new features, open an issue in the repository.
