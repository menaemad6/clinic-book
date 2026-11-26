---
phase: 9
title: "Dashboard + settings"
status: pending
priority: P0
effort: "7h"
dependencies: [2, 3]
owner: "Andrew Nagy"
issues: ["#14", "#15", "#10", "#11"]
branch: "feat/dashboard-calendar"
---

# Phase 9: Dashboard + settings

## Goal

Give the clinic one screen to run the day and one place to configure the practice. Every query
is tenant-scoped by RLS; a doctor sees only their own calendar.

## Files to Create / Modify

- Create: `src/app/dashboard/page.tsx` (+ `layout.tsx` auth guard)
- Create: `src/app/dashboard/settings/page.tsx` (+ tabs: profile, services, locations, hours, staff)
- Create: `src/features/dashboard/**` — `DayCalendar`, `DateSwitcher`, `BookingList`,
  `LocationFilter`, `WalkInDialog`, `BlockSlotDialog`, queries
- Create: `src/features/settings/**` — profile/service/location/hours forms, staff/doctors admin
- Reuse: `src/components/ui/**`, Once UI, `src/features/booking/core` validators (read-only)
- Create: `tests/e2e/dashboard.spec.ts` (run in Phase 11); `tests/integration/dashboard-rls.test.ts`

## Dashboard (#14, #15)

- **Day calendar** (default): one column per doctor, bookings as blocks; date switcher
  (prev/next/today); location filter (default all).
- **Booking list** for the day: time, patient name, phone, age, service, location, status.
- Role scoping: doctor → own bookings only; receptionist/manager → clinic calendar.
- Actions:
  - Cancel booking (doctor/receptionist/manager) → frees slot.
  - **Add walk-in** (receptionist/manager): name, phone, age, location → creates a booking
    that looks identical to an online one.
  - **Block slot**: inserts a `status='blocked'` booking so availability excludes it.
- Mobile-friendly layout.

## Settings (#10, #11)

- Edit profile (name, specialty, bio, photo), service (name, duration), locations (add/edit/
  remove with the delete guard), working hours (per weekday, Africa/Cairo).
- Deleting a location with future bookings → blocked with a clear message.
- Clinic manager: add/remove doctors (each gets a `doctors` row + page) and add/remove staff
  (owner/manager/receptionist roles).
- Add a "Public page" tab consuming the shared `PresetPicker`/`TemplatePicker` + content/asset
  fields from the theming plan (Phase 8 of that plan) — do not fork theme logic.
- Validation mirrors onboarding; saves go through server actions with server-derived `tenant_id`.

## MVP cut

Calendar can be a clean day column list (no drag/drop, no month view). Block slot = a dialog
that picks a time range. Staff/doctors admin can be a simple list + invite form. Ship read +
cancel + walk-in + block + profile/locations/hours first.

## Acceptance criteria

- [ ] Dashboard shows only the current tenant's bookings; a doctor sees only their own.
- [ ] Walk-in appears in the calendar immediately.
- [ ] Blocked slot cannot be booked from the public page.
- [ ] Settings save profile, service, locations, hours.
- [ ] Manager can add/remove a doctor and staff.
- [ ] Deleting a location with future bookings is blocked.
- [ ] English copy; 360px pass.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e -- dashboard
```
