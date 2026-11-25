# AGENTS.md

Rules for every AI agent (OpenCode, Claude Code, Cursor, Copilot) working in this repo.

**Read this, then `docs/PROJECT.md`, then `docs/GIT_WORKFLOW.md`, then the relevant spec in `docs/specs/`.**

## 1. What this is

**ClinicBook (working name)** — multi-tenant doctor booking. Each doctor gets a public page on a subdomain; patients book; clinics manage from a dashboard.

## 2. Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript strict |
| Styling | Tailwind CSS + shadcn/ui |
| State | Zustand (client only) |
| Backend | Supabase (Postgres, Auth, RLS) |
| Tests | Vitest + React Testing Library, Playwright |
| CI/CD | GitHub Actions + Vercel (`dxb1`) |

## 3. Commands

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

All four (`lint`, `typecheck`, `test`, `build`) must pass before a PR.

## 4. Non-negotiable rules

1. Never push to `main`. Branch + PR only.
2. One issue per PR. Link it: `Closes #12`.
3. CI must be green before review.
4. Every behavior change needs a test.
5. Conventional Commits only.
6. Small PRs (< 400 lines).
7. No secrets in git. Use `.env.local`; document in `.env.example`.
8. Arabic-first: all UI strings go through the i18n dictionary.
9. RTL is default; verify every screen.
10. No new dependency without a one-line reason.
11. No PHI. This is a booking app — never store diagnosis, prescriptions, or medical notes.
12. Do not rewrite another member's work to make your task easier.

## 5. Definition of Done

- [ ] Merged via reviewed PR
- [ ] CI green (lint, typecheck, tests, build)
- [ ] Tests cover the change
- [ ] Works on the deployed URL
- [ ] Issue closed, board → Done
- [ ] Spec updated if behavior changed
- [ ] No secrets, no debug logs

## 6. Layout

```
clinic-book/
├─ AGENTS.md
├─ docs/
│  ├─ PROJECT.md
│  ├─ GIT_WORKFLOW.md
│  ├─ TEAM.md
│  └─ specs/
├─ .github/
├─ src/
│  ├─ app/            # landing, dashboard, [slug] pages
│  ├─ components/
│  ├─ features/       # auth, tenant, doctor, booking, availability, reminders, ai
│  ├─ lib/            # supabase, i18n, utils
│  └─ server/         # actions, route handlers
├─ tests/
└─ supabase/migrations/
```

## 7. Domain rules

- **Tenant isolation is law.** Every tenant-owned row has `tenant_id`; every table has RLS. A query without a tenant filter is a bug.
- **Availability is pure.** Slot generation is a pure function of working hours, service duration, buffer, time off, and existing bookings. Inject time; no `Date.now()` inside the engine.
- **Booking is atomic.** Never `SELECT` then `INSERT` without a guard. Use a unique constraint on `(doctor_id, start_at)` and handle the conflict.
- **No medical data.** Store booking details only: name, phone, age, service, time.
- **A booking belongs to exactly one location.** The availability engine is per doctor; the booking stores the chosen `location_id`.
- **A doctor cannot publish without at least one location.**
- **Subdomain routing** lives in one middleware file. Do not scatter host parsing.
- **Manage links** use a random `manage_token`, not the booking id.

## 8. Security

- RLS on every table.
- Never trust client-sent `tenant_id`, prices, or slot times; derive them on the server.
- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` may reach the browser.
- Rate-limit signup and booking.
- Booking pages are public by design; dashboards require auth.

## 9. When unsure

1. Read the spec in `docs/specs/`.
2. Read the linked issue.
3. If still unclear, ask in the PR. Do not guess.
