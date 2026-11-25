# Andrew Nagy — Clinic Side

## One-line

You own the clinic's daily screen and its settings: day calendar, walk-ins, blocking time, and managing the doctor profile, locations, hours, and staff.

## Read first

- [`AGENTS.md`](../../AGENTS.md)
- [`docs/PROJECT.md`](../PROJECT.md) — §5 roles, §8 data model
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 03 — Clinic Dashboard & Reminders`](../specs/03-dashboard-and-reminders.md) — **dashboard section only**
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **the fields used in settings**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **booking statuses**

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 10 | Settings: profile, service, locations, hours | P1 | 2, 6 |
| 11 | Settings: staff + doctors (clinic) | P1 | 10 |
| 14 | Dashboard day calendar + list | P0 | 2, 6 |
| 15 | Walk-ins + block slot | P0 | 14 |

## You own (folders/files)

```
src/app/dashboard/**            # calendar + settings
src/features/dashboard/**
src/features/settings/**
```

## You must NOT touch

- `supabase/migrations/**`, `src/lib/supabase/**`, `src/middleware.ts` — Leader
- `src/features/availability/**`, `src/features/booking/core/**`, `src/server/api/**` — Leader
- `src/features/reminders/**`, `src/lib/email/**`, `tests/e2e/**` — Leader
- `src/app/(auth)/**`, `src/app/onboarding/**` — Joliano Raafta
- `src/app/[slug]/**`, `src/app/booking/[token]/**` — Abanob Reda

## What you depend on from the Leader

- Tables `bookings`, `doctors`, `locations`, `services`, `working_hours`, `time_off`, `users`.
- RLS that scopes every query to the tenant, and to the doctor for doctor-role users.
- Shared UI in `src/components/ui/**`.

## What "done" means

- Dashboard shows only the current tenant's bookings; a doctor sees only their own.
- Day calendar with a date switcher and a booking list including location.
- Walk-ins appear exactly like online bookings.
- A blocked slot cannot be booked from the public page.
- Settings can edit profile, service, locations, and working hours.
- A clinic manager can add/remove doctors and staff.
- AR/EN and RTL pass at 360px.

## Day plan

- **Day 1:** dashboard shell + settings screens.
- **Day 2:** walk-ins, block slot, settings (profile/service/locations/hours).
- **Day 3:** settings (staff/doctors), RTL/mobile.

## Demo (60s)

Open the dashboard → show today's bookings → add a walk-in → block a slot → open settings → add a second location → add a doctor (clinic).

## Checklist before the demo

- [ ] Doctor role cannot see another doctor's bookings
- [ ] Walk-in appears immediately
- [ ] Blocked slot is not bookable
- [ ] Settings save profile, locations, and hours
- [ ] Manager can add a doctor and staff
