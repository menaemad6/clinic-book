# Abanob Reda — Patient Side

## One-line

You own the patient's entire experience: the public doctor page, choosing a location and a slot, booking, and managing the booking afterwards.

## Your implementation plan

Master plan: [`plans/261125-2355-phase1-mvp-buildout/plan.md`](../../plans/261125-2355-phase1-mvp-buildout/plan.md)

Your phase:

| Phase | File | Issues |
|---|---|---|
| 8 | [Public page + booking + manage UI](../../plans/261125-2355-phase1-mvp-buildout/phase-08-public-page-booking-ui.md) | #20, #12, #13 |

MVP renders **one fixed public layout on the base theme**; the preset/template system is deferred to Phase 2.

## Unblock status (2026-11-26)

**You are not blocked — start now.** On `main` today:

- **Ready:** full schema + RLS + seed (#2), all five API routes returning the documented shapes (#6).
- **Stubbed (safe to build against):** `GET /api/availability` currently returns `{ slots: [] }` (real engine #4 is Mena's next); `POST /api/bookings` + reschedule/cancel return fake bookings (real atomic core #5 follows). **Host routing (#3) is not built yet** — create `src/app/s/[slug]/page.tsx` and the manage routes now; Mena wires `src/middleware.ts`.
- **Seed for testing:** tenants `dr-ahmed` (2 locations) and `smile-clinic` (2 doctors); see `supabase/seed.sql`.

**Rule if something is missing or stubbed:** build the UI against the documented shapes in `src/server/api/schemas.ts` and `src/features/booking/core/types.ts`. When slots are empty, render from a local fixture behind a flag so you can finish layout; Mena swaps the real engine. Do not change the API shape. Open the PR; Mena reviews and fixes integration properly.

## Read first

- [`AGENTS.md`](../../AGENTS.md) — rules, current state, task loop, API shapes
- [`docs/PROJECT.md`](../PROJECT.md) — §8 data model
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **public page content + locations**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **your main spec**
- [`Spec 03 — Clinic Dashboard & Reminders`](../specs/03-dashboard-and-reminders.md) — **booking statuses only**

## Prerequisites

- Issue **#1 (scaffold)** is merged and `package.json` exists. **If not, stop.**
- You are added as a collaborator on `menaemad6/clinic-book`.
- You ran `git pull`, `npm install`, and have `.env.local`.

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 20 | Public doctor page | P0 | 2, 6 |
| 12 | Slot picker + booking form | P0 | 4, 6 |
| 13 | Manage/reschedule/cancel page | P0 | 5, 12 |

## Start here (do them in this order)

| Order | Issue | Branch | PR title |
|---|---|---|---|
| 1 | #20 | `feat/public-doctor-page` | `feat(page): public doctor page` |
| 2 | #12 | `feat/booking-form` | `feat(booking): slot picker and booking form` |
| 3 | #13 | `feat/manage-booking` | `feat(booking): manage, reschedule, cancel` |

For each: move the issue to **In Progress** → branch from `main` → build → verify → PR (`Closes #N`) → move to **In Review** → request `@menaemad6`. **Do not merge.**

## You own (folders/files)

```
src/app/[slug]/**
src/app/booking/[token]/**
src/features/doctor-page/**
src/features/booking/ui/**
```

## You must NOT touch

- `supabase/migrations/**`, `src/lib/supabase/**`, `src/middleware.ts` — Mena
- `src/features/availability/**`, `src/features/booking/core/**`, `src/server/api/**` — Mena
- `src/features/reminders/**`, `src/lib/email/**`, `tests/e2e/**` — Mena
- `src/app/(auth)/**`, `src/app/onboarding/**`, `src/app/dashboard/settings/**` — Joliano Raafta
- `src/app/dashboard/**`, `src/features/reminders/**` — Andrew Nagy

## What you depend on from Mena

- `GET /api/availability?doctorId=&date=` → real slots.
- `POST /api/bookings` → booking + `manageToken`.
- `POST /api/bookings/[token]/reschedule`
- `POST /api/bookings/[token]/cancel`
- The unique constraint that makes double-booking impossible.

Build against Mena's stubs on Day 1; swap to the real responses on Day 2. If a shape is missing a field, comment on issue **#6** — do not invent a parallel API.

## What "done" means

- Page shows profile, all locations, hours, and contact.
- Slots match the availability API exactly.
- Patient picks location (if more than one), slot, then enters name + phone + age.
- Booking is auto-confirmed and shows the correct location address.
- Double-booking shows a clear conflict and refreshes slots.
- Manage link works without login; reschedule and cancel free the old slot.
- English copy and 360px mobile pass.

## Verify before every PR

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Manual:
- Doctor with 2 locations → both shown; booking stores the chosen one.
- Book the same slot in two browsers → only one succeeds.
- Manage link works in a private window; reschedule frees the old slot.

## Day plan

- **Day 1:** public page layout, calendar shell with mock slots.
- **Day 2:** wire availability, booking form, confirmation, manage page.
- **Day 3:** conflict state, reschedule/cancel polish, mobile.

## Demo (60s)

Open `dr-ahmed.<domain>` → see two locations → pick one → pick 6:30 PM → book → confirmation shows the right address → cancel via the link.

## Checklist before the demo

- [ ] Slots come from the real API, not mocks
- [ ] Location is stored on the booking
- [ ] Double-booking is impossible
- [ ] Manage link works in a private window
- [ ] Mobile (360px) checked

## If blocked

Comment on the issue with what you tried and the exact error, and tag `@menaemad6`. Do not guess product behavior.
