# Architecture

## Overview

TaskFlow is a single-page React application talking directly to Supabase. There is no custom
application server in the request path — the Express server (`server.js`) only serves static build
output. All business rules that matter are enforced by PostgreSQL row-level security.

```
┌──────────────────────────────────────────────┐
│  Browser — React 18 SPA                      │
│                                              │
│  App.tsx                                     │
│   ├─ isSupabaseConfigured() gate             │
│   ├─ ThemeProvider / AuthProvider / Toast    │
│   ├─ Router (hash-based)                     │
│   └─ ProtectedRoute → AppLayout → Page       │
│                                              │
│  supabase-js client (anon key)               │
└───────────────┬──────────────────────────────┘
                │ HTTPS, JWT in Authorization header
                ▼
┌──────────────────────────────────────────────┐
│  Supabase                                    │
│   ├─ GoTrue (Auth)  — issues JWT             │
│   ├─ PostgREST      — REST over Postgres     │
│   ├─ Edge Function  — activity (Deno)        │
│   └─ PostgreSQL                              │
│        ├─ RLS policies (auth.uid())          │
│        ├─ triggers                           │
│        └─ indexes                            │
└──────────────────────────────────────────────┘
```

## Data model

| Table | Purpose | Key relationships |
|---|---|---|
| `profiles` | User profile + role (`admin` \| `member`) | PK references `auth.users(id)` ON DELETE CASCADE |
| `projects` | Project metadata | `created_by` → `profiles(id)` |
| `project_members` | Junction: which users belong to which projects | Unique on `(project_id, user_id)` |
| `tasks` | Task with priority, status, due date, assignee | `project_id` → `projects` (cascade), `assigned_to` → `profiles` (SET NULL) |
| `activity_logs` | Audit trail of task/project actions | Nullable `project_id` / `task_id` |

Enumerated values are enforced with `CHECK` constraints rather than application validation:

- `profiles.role` ∈ `admin`, `member`
- `tasks.priority` ∈ `low`, `medium`, `high`, `urgent`
- `tasks.status` ∈ `todo`, `in_progress`, `completed`

The same union types are mirrored in `src/types/index.ts`, so an invalid status is a TypeScript
error at compile time *and* a constraint violation at write time.

### Deletion semantics

Deleting a project cascades to its tasks and memberships. Deleting a user cascades to their
profile and the projects they created. Unassigning is modelled as `SET NULL` on
`tasks.assigned_to` — deleting a user does not delete tasks they were working on.

## Security model

RLS is enabled on all five tables. Summary of the policies in the migration:

| Table | Read | Write |
|---|---|---|
| `profiles` | Any authenticated user | Own row only (`auth.uid() = id`) |
| `projects` | Members of the project, or its creator | Insert: users with `role = 'admin'`. Update/delete: creator only |
| `project_members` | Members of the same project | Managed by the project creator |
| `tasks` | Members of the task's project, or its creator | Insert: project members. Update: assignee, admin, or creator. Delete: creator or admin |
| `activity_logs` | Members of the project, or the acting user | Insert restricted to `user_id = auth.uid()` |

Because these are database policies, they hold regardless of how the API is called. The frontend
does not need to be trusted.

### Triggers

- **`handle_new_user()`** — `SECURITY DEFINER`, `AFTER INSERT ON auth.users`. Reads `full_name`
  and `role` from the signup metadata and inserts the matching `profiles` row. Runs with
  `search_path = ''` so the elevated function cannot be hijacked by a shadowed schema.
- **`update_updated_at()`** — `BEFORE UPDATE` on `profiles`, `projects`, `tasks`. Timestamps are
  maintained by the database, so they cannot drift when a write comes from somewhere other than
  this app.

### Indexes

Indexes exist on the columns queries actually filter and join on: `tasks(project_id)`,
`tasks(assigned_to)`, `tasks(status)`, `tasks(due_date)`, `project_members(project_id)`,
`project_members(user_id)`, `activity_logs(project_id)`, `activity_logs(task_id)`,
`profiles(role)`.

## Frontend structure

### Configuration gate

`App.tsx` calls `isSupabaseConfigured()` before mounting any provider. If configuration is
invalid, it renders `SupabaseSetup` instead of the app. `getSetupIssue()` classifies the failure
into one of `secret-in-env`, `url-is-key`, `missing-key`, `missing-url`, or `invalid-url`, so the
setup screen can name the actual problem rather than showing a generic error.

The `secret-in-env` check exists because a `sb_secret_*` service-role key bypasses every RLS
policy described above. Vite inlines `VITE_*` variables into the client bundle, so such a key
would be published to every visitor.

### State

Three React contexts, no external state library:

- **`AuthContext`** — session, profile, and auth actions. Subscribes to
  `supabase.auth.onAuthStateChange` and unsubscribes on unmount. Maps Supabase error strings to
  actionable messages (rate limiting, missing migration) instead of surfacing raw errors.
- **`ThemeContext`** — light/dark, persisted.
- **`ToastContext`** — transient notifications.

### Routing

Hash-based routing implemented in `App.tsx` — a `hashchange` listener and two route maps
(`publicRoutes`, `protectedRoutes`). `ProtectedRoute` waits for the auth loading flag, redirects
to `#/login` when there is no session, and otherwise wraps the page in `AppLayout`. Hash routing
means the static host needs no rewrite rules, though `server.js` provides an SPA fallback anyway.

### Optimistic updates

Dragging a task between columns (`TaskBoardPage.tsx`) applies the new status to local state
immediately, then issues the update. If the write fails, the previous status is restored and an
error toast is shown. Successful moves append an `activity_logs` row describing the transition.

## Known limitations

Documented deliberately rather than left for a reader to find:

- **No automated tests beyond the config layer.** Auth flows and board interactions are untested;
  they require mocking the Supabase client.
- **`user` is typed `any` in `AuthContext`.** It should use `User` from `@supabase/supabase-js`.
- **The router is hand-rolled.** It has no nested routes, no route parameters, and
  `window.location.hash` is assigned during render rather than in an effect.
- **`getSetupIssue()` has an unreachable branch.** `invalid-url` cannot be returned, because
  `getSupabaseConfig()` already filters out invalid URLs before that check runs — an invalid URL
  surfaces as `missing-url`.
- **Role checks are per-policy, not centralised.** Adding a role would mean editing several
  policies rather than one definition.
- **`supabase/.temp/` is committed** and should be gitignored.
