# TaskFlow — Team Task Manager

A multi-user team task manager built with React 18, TypeScript, and Supabase, where **access
control is enforced in the database rather than in the UI**.

Every table has row-level security enabled. A user who is not a member of a project cannot read
its tasks even if they call the API directly — hiding a button in the frontend is not the security
boundary here.

<!-- TODO: add a screenshot of the Kanban board here. A README with no screenshot gets skimmed. -->
<!-- ![TaskFlow board](docs/board.png) -->

---

## Features

- Email/password authentication with protected routes
- Projects with membership management and role-based permissions (`admin` / `member`)
- Kanban board with drag-and-drop status transitions and optimistic updates that roll back on
  server error
- Task CRUD with priority, due date, assignee, search, and multi-field filtering
- Activity log recording who changed what and when
- Dashboard overview, user profiles, dark mode, toast notifications

## Tech Stack

| Layer | Technology |
|---|---|
| UI | React 18, TypeScript, Tailwind CSS, lucide-react |
| Build | Vite 5 |
| Backend | Supabase — PostgreSQL, Auth, Row-Level Security |
| Serverless | Supabase Edge Function (Deno) for activity logging |
| Production server | Express 4, static build with SPA fallback |
| Tooling | ESLint 9, typescript-eslint, Vitest |

---

## Architecture

Full detail in **[ARCHITECTURE.md](ARCHITECTURE.md)**. The short version:

```
Browser (React SPA)
  │
  ├─ supabase-js ──► Supabase Auth        (session, JWT)
  │                       │
  │                       ▼
  └─ supabase-js ──► PostgREST ──► PostgreSQL
                                     ├─ RLS policies evaluated per query using auth.uid()
                                     ├─ handle_new_user()  trigger → provisions profile on signup
                                     └─ update_updated_at() trigger → maintains timestamps
```

Three design decisions worth calling out:

**1. Authorisation lives in Postgres.** All five tables (`profiles`, `projects`,
`project_members`, `tasks`, `activity_logs`) have RLS enabled with explicit policies per
operation. The client holds only a public anon key; the database decides what that key's user may
see.

**2. Profiles are created by a database trigger, not by the client.** `handle_new_user()` is a
`SECURITY DEFINER` function on `auth.users` insert. If profile creation were a second client call
after signup, a dropped request would leave an auth user with no profile row.

**3. The config layer fails loudly on credential mistakes.** `src/lib/supabaseConfig.ts` refuses
to start the app if a `sb_secret_*` service-role key has been placed in a client-side environment
variable, and validates that the URL is an HTTPS `*.supabase.co` host. Shipping a service-role key
to the browser bypasses every RLS policy above, so this is checked rather than assumed.

---

## Getting Started

### Prerequisites

- Node.js 18+
- A free Supabase project

### 1. Install

```bash
git clone https://github.com/bhadoriatanmay-png/Team-Task-manager-.git
cd Team-Task-manager-
npm install
```

### 2. Apply the database schema

In the Supabase dashboard, open **SQL Editor** and run the contents of:

```
supabase/migrations/20260515071248_create_initial_schema.sql
```

This creates all tables, RLS policies, indexes, and triggers. The app will not work until this
has run — signup will fail with a database error.

### 3. Configure environment

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Use the **anon / publishable** key from *Project Settings → API*. Never the `service_role` key —
it is exposed to anyone who loads the page, and the app will refuse to start if it detects one.

### 4. Run

```bash
npm run dev
```

If the environment is misconfigured, the app renders a setup screen naming the specific problem
(missing key, invalid URL, secret key in a public variable) instead of failing silently.

---

## Usage

1. **Sign up** — choose `admin` to create projects, or `member` to be assigned to them.
2. **Create a project** (admin) from the Projects page and add members.
3. **Open the board** — create tasks with priority, due date, and assignee.
4. **Drag a task** between To Do / In Progress / Completed. The UI updates immediately and reverts
   with an error toast if the write is rejected by RLS or the network.
5. **Check the dashboard** for the activity log of recent changes.

To try the permission model: create a project as one admin, then sign in as a user who is not a
member. The project and its tasks will not appear — and will not be returned by the API either.

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm start` | Serve `dist/` via Express (reads `process.env.PORT`) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |

## Tests

```bash
npm test
```

Unit tests cover the configuration and credential-validation layer in
`src/lib/supabaseConfig.test.ts` — URL validation, detection of a service-role key in a public
env var, and the setup-issue classification used to render the setup screen.

## Deployment

The app builds to static assets served by `server.js`, an Express server with SPA fallback routing
that binds `process.env.PORT`.

```bash
npm run build
npm start
```

Deploys to any Node host (Railway, Render, Fly.io). Set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` as build-time environment variables — Vite inlines them at build time, so
they must be present when `npm run build` runs, not only at runtime.

## Project Structure

```
src/
├─ pages/        LandingPage, Login, Signup, Dashboard, Projects, TaskBoard, Profile
├─ components/
│  ├─ ui/        Button, Input, Modal, Badge, Select, Toast, Pagination, EmptyState
│  ├─ AppLayout  Shell for authenticated routes
│  └─ SupabaseSetup  Setup screen shown when config is invalid
├─ contexts/     AuthContext, ThemeContext, ToastContext
├─ lib/          supabase client, supabaseConfig (validation)
├─ types/        Shared domain types
└─ App.tsx       Hash router + route protection

supabase/
├─ migrations/   Schema, RLS policies, indexes, triggers
└─ functions/    Deno edge function for activity logging

server.js        Express production server
```

## License

MIT — see [LICENSE](LICENSE).
