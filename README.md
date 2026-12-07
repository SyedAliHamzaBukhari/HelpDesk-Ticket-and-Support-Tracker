# HelpDesk Ticket Support Tracker

Support ticket tracker built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Prisma and Supabase Auth.

**Module 1 scope:** working authentication with role-based redirects plus the UI skeleton. All page data is hard-coded mock data; Module 2 replaces it with Prisma queries.

## What works today

| Requirement | Status |
| --- | --- |
| Customer, agent and admin can sign in and out | ✅ |
| Each role lands on the right page (`/tickets` vs `/dashboard`) | ✅ |
| A customer opening `/dashboard` directly is redirected | ✅ |
| All six pages render (`/login`, `/register`, `/tickets`, `/tickets/[id]`, `/tickets/new`, `/dashboard`) | ✅ |
| Prisma migration applied | ✅ (`prisma/migrations/20261207144749_init`) |

## Quick start (demo mode, no external services)

```bash
npm install          # also runs `prisma generate`
cp .env.example .env # optional: only DATABASE_URL is needed for migrations
npm run dev
```

With no Supabase keys in the environment the app runs in **demo mode**: three seeded accounts sign in against an HMAC-signed session cookie, so the role-based routing and the whole UI can be exercised offline.

| Role | Email | Password | Lands on |
| --- | --- | --- | --- |
| Customer | `customer@demo.test` | `customer123` | `/tickets` (own tickets only) |
| Agent | `agent@demo.test` | `agent123` | `/dashboard` |
| Admin | `admin@demo.test` | `admin123` | `/dashboard` |

Demo mode is a Module 1 scaffold, not an auth provider: registration is disabled, and nothing is written to Postgres. Set `DEMO_MODE=0` to make missing Supabase credentials a hard error (recommended for staging and production).

## Supabase setup

1. **Create the project**, then copy the connection strings into `.env`:
   - `DATABASE_URL` — the **pooled** connection (Supavisor, port 6543).
   - `DIRECT_URL` — the **direct** connection (port 5432). `prisma migrate` uses this; migrations hang or fail against the pooler.
2. **Apply the schema** with `npm run prisma:migrate` locally, or `npx prisma migrate deploy` against the Supabase database.
3. **Add the signup trigger** — run [`supabase/sql/001_profile_trigger.sql`](supabase/sql/001_profile_trigger.sql) in the SQL editor. Every new auth user gets a `profiles` row with the default `customer` role.
4. **Harden the tables** — run [`supabase/sql/002_rls.sql`](supabase/sql/002_rls.sql). Prisma bypasses RLS, so these policies only protect direct Supabase client access; they are defence in depth, not the authorisation boundary.
5. **Create the three demo users** in Authentication → Users with *Auto Confirm User* enabled, then run [`supabase/sql/003_promote_demo_users.sql`](supabase/sql/003_promote_demo_users.sql) to set the `agent` and `admin` roles.
6. **Turn off email confirmation** for development (Authentication → Providers → Email), otherwise test sign-ins are blocked by the confirmation mail.
7. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env`. The app switches to real Supabase auth automatically.

Free Supabase projects pause after inactivity — resume the project if the first connection fails.

## How authorisation works

Three layers, each with a different job:

1. **`src/proxy.ts`** (Next.js 16 renamed Middleware to Proxy) refreshes the Supabase session cookies and blocks every route except `/login` and `/register`. Signed-in users are bounced off the auth screens. It deliberately makes **no role decisions** — it never touches the database, so it stays fast and runs on every request.
2. **Server-side guards** in `src/lib/auth/session.ts` (`requireUser`, `requireStaff`, `requireRole`) read the session on the server and redirect by role. `(app)/dashboard/layout.tsx` uses `requireStaff()`, so a customer hitting `/dashboard` is redirected to `/tickets` before any dashboard markup renders.
3. **The login Server Action** resolves the role from the database and redirects to that role's landing page.

The role always comes from the `profiles` table, read server-side with Prisma — never from the JWT, the browser session or user-editable metadata. A missing profile row falls back to `customer`, the least privileged role.

Ticket detail pages additionally check ownership, so a customer who guesses another customer's ticket id gets a 404 rather than somebody else's data.

> **Why not check roles in the Proxy?** The role lives in Postgres, and querying it on every request (including prefetches for CSS and JS) would add a database round trip to the hot path. The Proxy handles "are you signed in"; the server components handle "are you allowed".

## Project structure

```
prisma/
  schema.prisma                  Role/Status/Priority enums, Profile, Ticket, Comment, StatusHistory
  migrations/                    Applied migration (indexes on status, priority, createdBy, assignedTo)
src/
  proxy.ts                       Session refresh + route protection
  app/
    page.tsx                     Redirects to the role landing page
    (auth)/login|register/       Public auth screens
    (app)/layout.tsx             Signed-in shell with role-aware nav
    (app)/tickets/               List, detail, new (mock data)
    (app)/dashboard/             Staff-only placeholder dashboard
  components/                    shadcn primitives + app components
  lib/
    auth/actions.ts              login / register / logout Server Actions
    auth/session.ts              Server-side session + role guards
    auth/demo.ts                 Demo accounts and signed cookie
    data/mock-tickets.ts         Module 1 fixtures (shape mirrors Prisma models)
    domain.ts                    Shared Role/Status/Priority types
    supabase/                    Browser, server and Proxy Supabase clients
supabase/sql/                    Trigger, RLS policies, role promotion
e2e/auth.spec.ts                 Role flows, redirects and page rendering
```

## Notes on the Next.js version

The project has `cacheComponents` and `partialPrefetching` enabled. Reading cookies in a Server Component cannot be prerendered, so every route that resolves the session exports `instant = false` — the documented way to let a segment block on request data instead of being prerendered into the static shell. Static pages (`/tickets/new`) stay static.

`npm run typecheck` runs `next typegen` first, because route types (`LayoutProps`, `PageProps`) are generated.

`/` answers a plain `200 ok` when the request does not ask for HTML, and redirects browsers to their role landing page. The workspace monitor polls `/` and treats any 3xx as "service down", so the proxy separates health probes from real navigations by `Accept: text/html`. Keep that carve-out if you change the root route.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm test` | Vitest unit tests (plus a Prisma integration test when `DATABASE_URL` is set) |
| `npm run test:e2e` | Playwright: all three role flows, redirects, page rendering |
| `npm run prisma:migrate` | Create/apply a migration |
| `npm run prisma:generate` | Regenerate the Prisma client |

Install the Playwright browser once before running end-to-end tests:

```bash
npx playwright install chromium
```

Keep Supabase service-role keys and database credentials server-side; never expose them through `NEXT_PUBLIC_*` variables.

## Module 2 handover

- `src/lib/data/mock-tickets.ts` is the only source of page data. Its types mirror the Prisma models, so swapping `listMockTickets` for a Prisma query does not touch the components.
- `/tickets/new` validates but does not submit; `onSubmit` in `src/components/tickets/new-ticket-form.tsx` is where the create action goes.
- The dashboard cards are empty on purpose; they need aggregate queries.
- Ticket detail renders a disabled comment box — comments, assignment and status transitions are the next writes.
