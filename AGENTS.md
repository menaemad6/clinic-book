# AGENTS.md

Rules for every AI agent (OpenCode, Claude Code, Cursor, Copilot) working in this repo.

**Read in this order:** this file → `DESIGN.md` → `docs/DESIGN_SYSTEM.md` → `docs/PROJECT.md` → `docs/GIT_WORKFLOW.md` → `docs/members/<your-member>.md` → the relevant spec in `docs/specs/`.

---

## 1. What this is

**Klinic** — multi-tenant doctor booking. Each doctor gets a public page on a subdomain; patients book; clinics manage from a dashboard.

## 2. Current state (read this before doing anything)

The repo contains the **Next.js 15.5 + Once UI foundation**, plus docs, specs, CI, and the board.

- `package.json`, `src/`, and the app shell exist; `npm run dev` serves the Once UI smoke page at `http://localhost:3000`.
- Supabase is linked and seeded; migrations and RLS are applied. `.env.local` holds the project keys.
- API handlers live in `src/app/api/**` (Next.js routes). Shared validation/rate-limit helpers stay in `src/server/api/**`.
- English only in Phase 1: `lang="en" dir="ltr"`. Arabic + RTL are Phase 2.
- **Feature work starts after issue #1 is merged.** If `package.json` is missing on your branch, stop and comment: "Blocked: waiting on #1 (scaffold)."

## Phase 2 working state

Final delivery is due 22 December 2026. Keep branches after merge for grading history. Joliano owns email delivery and privacy documentation. Andrew owns SRS/UML and dashboard work. Review Phase 2 PRs before treating features as merged.

The Phase 2 AI chat PR defines `POST /api/ai/chat` with `{ tenantId, messages }` (1–10 messages including a user message). It returns `{ reply, suggestedDoctorId, emergency }`. Confirm the contract after the AI PR merges. See [PDPL](docs/PDPL.md) for data handling.

## 3. Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15.5 (App Router) + TypeScript strict |
| UI system | Once UI (`@once-ui-system/core`) — props-first; no Tailwind, no shadcn |
| Language | English only (Phase 1); Arabic + RTL are Phase 2 |
| State | Zustand (client only) |
| Backend | Supabase (Postgres, Auth, RLS) |
| Tests | Vitest + React Testing Library, Playwright |
| CI/CD | GitHub Actions + Vercel (`dxb1`) |

## 4. Bootstrap (first time on this repo)

```bash
git checkout main
git pull
npm install
cp .env.example .env.local     # ask Mena for Supabase keys
npm run dev
```

If `package.json` does not exist, the scaffold is not merged yet. Stop.

## 5. Commands

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

All four (`lint`, `typecheck`, `test`, `build`) must pass before a PR.

## 6. Task loop (every task)

1. Read the GitHub issue and its linked spec.
2. Move the issue to **In Progress** on the project board.
3. Branch from up-to-date `main`:
   ```bash
   git checkout main && git pull
   git checkout -b <branch-from-your-member-file>
   ```
4. Build only what the issue's acceptance criteria require. No extra scope.
5. Add or update tests for the behavior.
6. Verify locally:
   ```bash
   npm run lint && npm run typecheck && npm test && npm run build
   ```
7. Commit with Conventional Commits:
   ```bash
   git add .
   git commit -m "feat(area): short subject"
   ```
8. Push and open a PR:
   ```bash
   git push -u origin HEAD
   gh pr create --fill --body "Closes #N"
   ```
9. Move the issue to **In Review** and request a review from `@menaemad6`.
10. **Do not merge.** Mena merges after review and green CI.

## 7. Non-negotiable rules

1. Never push to `main`. Branch + PR only.
2. One issue per PR. Link it: `Closes #12`.
3. CI must be green before review.
4. Every behavior change needs a test.
5. Conventional Commits only.
6. Small PRs (< 400 lines).
7. No secrets in git. Use `.env.local`; document in `.env.example`.
8. English only in Phase 1. No i18n layer yet; write English copy directly.
9. Use Once UI components (`Column`, `Row`, `Grid`, `Button`, `Input`). Do not add Tailwind or shadcn.
10. No new dependency without a one-line reason.
11. No PHI. This is a booking app — never store diagnosis, prescriptions, or medical notes.
12. Do not rewrite another member's work to make your task easier.
13. Do not change an API contract yourself. Comment on issue #6.
14. UI work reads `DESIGN.md` and uses the tokens/utilities in `src/app/globals.css`. No hardcoded tenant colours, fonts or arbitrary CSS.

## 8. Definition of Done

- [ ] Merged via reviewed PR
- [ ] CI green (lint, typecheck, tests, build)
- [ ] Tests cover the change
- [ ] Works on the deployed URL
- [ ] Issue closed, board → Done
- [ ] Spec updated if behavior changed
- [ ] No secrets, no debug logs

## 9. Layout

```
clinic-book/
├─ AGENTS.md
├─ docs/
│  ├─ PROJECT.md
│  ├─ GIT_WORKFLOW.md
│  ├─ TEAM.md
│  ├─ members/          # one brief per member
│  └─ specs/            # feature specs
├─ .github/
├─ src/
│  ├─ app/              # landing, dashboard, [slug] pages
│  ├─ components/       # shared UI
│  ├─ features/         # auth, tenant, doctor-page, booking, availability, dashboard, settings, reminders, ai
│  ├─ lib/              # supabase, email, utils
│  ├─ resources/        # once-ui.config.ts (theme, fonts, data style)
│  └─ server/           # route handlers
├─ tests/
│  ├─ unit/
│  └─ e2e/
└─ supabase/migrations/
```

## 10. Domain rules

- **Tenant isolation is law.** Every tenant-owned row has `tenant_id`; every table has RLS. A query without a tenant filter is a bug.
- **Availability is pure.** Slot generation is a pure function of working hours, service duration, buffer, time off, and existing bookings. Inject time; no `Date.now()` inside the engine.
- **Booking is atomic.** Never `SELECT` then `INSERT` without a guard. Use a unique constraint on `(doctor_id, start_at)` and handle the conflict.
- **No medical data.** Store booking details only: name, phone, age, service, time.
- **A booking belongs to exactly one location.** The availability engine is per doctor; the booking stores the chosen `location_id`.
- **A doctor cannot publish without at least one location.**
- **Subdomain routing** lives in one middleware file. Do not scatter host parsing.
- **Manage links** use a random `manage_token`, not the booking id.

## 11. Shared contracts

### Data model

| Table | Key fields |
|---|---|
| `tenants` | id, name, slug, type, status |
| `users` | id, tenant_id, email, role (`owner`/`manager`/`receptionist`) |
| `doctors` | id, tenant_id, name, specialty, bio, photo_url, phone |
| `locations` | id, tenant_id, doctor_id, name, address, map_url, phone, is_default |
| `services` | id, tenant_id, doctor_id, name, duration_min, is_default |
| `working_hours` | id, doctor_id, location_id, weekday, start_time, end_time |
| `time_off` | id, doctor_id, date, reason |
| `patients` | id, auth_user_id, name, phone, email |
| `bookings` | id, doctor_id, location_id, service_id, patient_id, patient_name, phone, age, start_at, end_at, status, manage_token |
| `reminders` | id, booking_id, channel, scheduled_at, sent_at |

### API shapes (Mena implements; members consume)

```http
GET /api/availability?doctorId=<uuid>&date=YYYY-MM-DD
→ { slots: [{ startAt, endAt, locationId }] }

POST /api/bookings
body: { doctorId, serviceId, locationId, startAt, patient: { name, phone, age, email? } }
→ { booking: { id, startAt, endAt, status, locationId }, manageToken }

POST /api/bookings/[token]/reschedule
body: { startAt }
→ { booking }

POST /api/bookings/[token]/cancel
→ { booking }

POST /api/ai/chat
body: { tenantId, messages: [{ role: "user" | "assistant", content }] }
→ { reply, suggestedDoctorId, emergency }
```

If a shape is missing a field you need, comment on issue **#6**. Do not invent a parallel API.

## 12. Security

- RLS on every table.
- Never trust client-sent `tenant_id`, prices, or slot times; derive them on the server.
- Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` may reach the browser.
- Rate-limit signup and booking.
- Booking pages are public by design; dashboards require auth.
- The AI key (GROQ_API_KEY) is server-only. Never expose it to the client.

## 13. If blocked or unsure

1. Re-read the issue and the spec.
2. Check `docs/specs/` and the API shapes above.
3. Comment on the issue with what you tried and the exact error, and tag `@menaemad6`.
4. Do not guess product behavior. Do not edit another member's folder.

Never claim a task is complete without running the verification commands and seeing them pass.
