# Abanob Reda — Patient Side

## One-line

You own the patient's entire experience: the public doctor page, choosing a location and a slot, booking, and managing the booking afterwards.

## Read first

- [`AGENTS.md`](../../AGENTS.md)
- [`docs/PROJECT.md`](../PROJECT.md) — §8 data model
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **public page content + locations**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **your main spec**
- [`Spec 03 — Clinic Dashboard & Reminders`](../specs/03-dashboard-and-reminders.md) — **booking statuses only**

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 20 | Public doctor page | P0 | 2, 6 |
| 12 | Slot picker + booking form | P0 | 4, 6 |
| 13 | Manage/reschedule/cancel page | P0 | 5, 12 |

## You own (folders/files)

```
src/app/[slug]/**
src/app/booking/[token]/**
src/features/doctor-page/**
src/features/booking/ui/**
```

## You must NOT touch

- `supabase/migrations/**`, `src/lib/supabase/**`, `src/middleware.ts` — Leader
- `src/features/availability/**`, `src/features/booking/core/**`, `src/server/api/**` — Leader
- `src/app/(auth)/**`, `src/app/onboarding/**`, `src/app/dashboard/settings/**` — Joliano Raafta
- `src/app/dashboard/**`, `src/features/reminders/**` — Andrew Nagy

## What you depend on from the Leader

- `GET /api/availability?doctorId=&date=` → real slots.
- `POST /api/bookings` → booking + `manageToken`.
- `POST /api/bookings/[token]/reschedule`
- `POST /api/bookings/[token]/cancel`
- The unique constraint that makes double-booking impossible.

Build against the stubs on Day 1; swap to real responses on Day 2.

## What "done" means

- Page shows profile, all locations, hours, and contact.
- Slots match the availability API exactly.
- Patient picks location (if more than one), slot, then enters name + phone + age.
- Booking is auto-confirmed and shows the correct location address.
- Double-booking shows a clear conflict and refreshes slots.
- Manage link works without login; reschedule and cancel free the old slot.
- AR/EN and RTL pass at 360px.

## Day plan

- **Day 1:** public page layout, calendar shell with mock slots.
- **Day 2:** wire availability, booking form, confirmation, manage page.
- **Day 3:** conflict state, reschedule/cancel polish, mobile/RTL.

## Demo (60s)

Open `dr-ahmed.<domain>` → see two locations → pick one → pick 6:30 PM → book → confirmation shows the right address → cancel via the link.

## Checklist before the demo

- [ ] Slots come from the real API, not mocks
- [ ] Location is stored on the booking
- [ ] Double-booking is impossible
- [ ] Manage link works in a private window
- [ ] RTL/mobile checked
