# Andrew Nagy — Clinic Side

## One-line

You own the clinic's daily screen and its settings: day calendar, walk-ins, blocking time, and managing the doctor profile, locations, hours, and staff.

## Your implementation plan

Master plan: [`plans/261125-2355-phase1-mvp-buildout/plan.md`](../../plans/261125-2355-phase1-mvp-buildout/plan.md)

Your phase:

| Phase | File | Issues |
|---|---|---|
| 9 | [Dashboard + settings](../../plans/261125-2355-phase1-mvp-buildout/phase-09-dashboard-settings.md) | #14, #15, #10, #11 |

MVP settings edit page copy/logo only; preset/template pickers are deferred.

## Unblock status (2026-11-26)

**You are not blocked — start now.** On `main` today:

- **Ready:** full schema + RLS + seed (#2). All tables your screens need exist: `bookings`, `doctors`, `locations`, `services`, `working_hours`, `time_off`, `users`, `tenant_pages`. RLS already scopes tenant reads and doctor-role bookings.
- **Yours to build:** dashboard (#14), walk-ins + block (#15), settings (#10, #11). Read Supabase directly with the server client; no new API needed.
- **Missing, not blocking:** Supabase keys are empty in `.env.local` (Mena must add them). Host routing (#3) is not needed for the dashboard.

**Rule if something is missing or stubbed:** if the DB is unreachable, put reads behind a small query module and return typed fixtures so you can finish the UI; swap to real queries when keys land. Do not invent a parallel API. Open the PR; Mena reviews and fixes integration properly.

## Read first

- [`AGENTS.md`](../../AGENTS.md) — rules, current state, task loop, API shapes
- [`docs/PROJECT.md`](../PROJECT.md) — §5 roles, §8 data model
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 03 — Clinic Dashboard & Reminders`](../specs/03-dashboard-and-reminders.md) — **dashboard section only**
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **the fields used in settings**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **booking statuses**

## Prerequisites

- Issue **#1 (scaffold)** is merged and `package.json` exists. **If not, stop.**
- You are added as a collaborator on `menaemad6/clinic-book`.
- You ran `git pull`, `npm install`, and have `.env.local`.

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 14 | Dashboard day calendar + list | P0 | 2, 6 |
| 15 | Walk-ins + block slot | P0 | 14 |
| 10 | Settings: profile, service, locations, hours | P1 | 2, 6 |
| 11 | Settings: staff + doctors (clinic) | P1 | 10 |

## Start here (do them in this order)

| Order | Issue | Branch | PR title |
|---|---|---|---|
| 1 | #14 | `feat/dashboard-calendar` | `feat(dashboard): day calendar and list` |
| 2 | #15 | `feat/walk-ins-block` | `feat(dashboard): walk-ins and block slot` |
| 3 | #10 | `feat/settings-profile` | `feat(settings): profile, service, locations, hours` |
| 4 | #11 | `feat/settings-staff` | `feat(settings): staff and doctors` |

For each: move the issue to **In Progress** → branch from `main` → build → verify → PR (`Closes #N`) → move to **In Review** → request `@menaemad6`. **Do not merge.**

## You own (folders/files)

```
src/app/dashboard/**            # calendar + settings
src/features/dashboard/**
src/features/settings/**
```

## You must NOT touch

- `supabase/migrations/**`, `src/lib/supabase/**`, `src/middleware.ts` — Mena
- `src/features/availability/**`, `src/features/booking/core/**`, `src/server/api/**` — Mena
- `src/features/reminders/**`, `src/lib/email/**`, `tests/e2e/**` — Mena
- `src/app/(auth)/**`, `src/app/onboarding/**` — Joliano Raafta
- `src/app/[slug]/**`, `src/app/booking/[token]/**` — Abanob Reda

## What you depend on from Mena

- Tables `bookings`, `doctors`, `locations`, `services`, `working_hours`, `time_off`, `users`.
- RLS that scopes every query to the tenant, and to the doctor for doctor-role users.
- Shared Once UI components in `src/components/**`.
- Booking data for the calendar; use the API shapes in `AGENTS.md` and do not invent new ones.

## What "done" means

- Dashboard shows only the current tenant's bookings; a doctor sees only their own.
- Day calendar with a date switcher and a booking list including location.
- Walk-ins appear exactly like online bookings.
- A blocked slot cannot be booked from the public page.
- Settings can edit profile, service, locations, and working hours.
- A clinic manager can add/remove doctors and staff.
- English copy and 360px mobile pass.

## Verify before every PR

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Manual:
- Log in as a doctor → only their bookings are visible.
- Add a walk-in → it appears immediately in the calendar.
- Block a slot → it cannot be booked from the public page.
- Settings: add a second location → available on the public page.

## Day plan

- **Day 1:** dashboard shell + settings screens.
- **Day 2:** walk-ins, block slot, settings (profile/service/locations/hours).
- **Day 3:** settings (staff/doctors), mobile.

## Demo (60s)

Open the dashboard → show today's bookings → add a walk-in → block a slot → open settings → add a second location → add a doctor (clinic).

## Checklist before the demo

- [ ] Doctor role cannot see another doctor's bookings
- [ ] Walk-in appears immediately
- [ ] Blocked slot is not bookable
- [ ] Settings save profile, locations, and hours
- [ ] Manager can add a doctor and staff

## If blocked

Comment on the issue with what you tried and the exact error, and tag `@menaemad6`. Do not guess product behavior.
