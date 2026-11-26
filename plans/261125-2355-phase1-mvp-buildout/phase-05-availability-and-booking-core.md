---
phase: 5
title: "Availability + atomic booking core"
status: pending
priority: P0
effort: "6h"
dependencies: [2]
owner: "Mena (Leader)"
issues: ["#4", "#5"]
branch: "feat/availability-engine"
---

# Phase 5: Availability + atomic booking core

## Goal

Make slot generation a pure, tested function of doctor hours + service duration + 5-minute
buffer + time off + existing bookings, and make booking writes atomic so two patients can
never take the same slot. Then replace the Phase 3 stubs with the real logic.

## Files to Create / Modify

- Create: `src/features/availability/engine.ts` — pure `generateSlots(input)`
- Create: `src/features/availability/types.ts`
- Create: `src/features/availability/window.ts` — next-30-days range helpers (Africa/Cairo)
- Create: `src/features/booking/core/create.ts` — atomic insert + conflict handling
- Create: `src/features/booking/core/manage.ts` — reschedule/cancel transactions
- Create: `src/features/booking/core/tokens.ts` — random `manage_token`, phone/age validation
- Modify: `src/server/api/availability/route.ts` — call engine with DB data
- Modify: `src/server/api/bookings/route.ts` — call `createBooking`
- Modify: `src/server/api/bookings/[token]/{reschedule,cancel}/route.ts`
- Create: `tests/unit/availability/engine.test.ts`
- Create: `tests/unit/booking/validation.test.ts`
- Create: `tests/integration/booking-concurrency.test.ts`

## Availability rules (Spec 02)

- Input is injected: `{ workingHours, serviceDurationMin, bufferMin: 5, timeOff, bookings, now, timezone: "Africa/Cairo" }`. **No `Date.now()` inside the engine.**
- A slot is bookable only if `slot + duration + buffer <= day end`.
- Past slots hidden; same-day allowed; up to 30 days ahead.
- One patient per slot; existing confirmed booking or block removes the slot; day off → none.
- Service crossing closing time → no slot.

Example day: hours 09:00–13:00, 30-min service, 5-min buffer → 09:00, 09:35, 10:10 …
(step = duration + buffer), last slot must still fit before 13:00.

## Atomic booking (Spec 02)

1. Server derives `doctor_id`, `tenant_id`, `location_id`, `service_id`, `start_at`, `end_at`
   — never trusts client times beyond the chosen `startAt`.
2. Validate: phone is Egyptian mobile, normalised to E.164 (`+20…`); age `0–120`.
3. Insert with generated `manage_token`; rely on `unique(doctor_id, start_at)`.
4. On `23505` conflict → return `409` "this slot was just taken"; caller refreshes slots.
5. Reschedule: in one transaction free old slot (or update the same row's `start_at` guarded by
   the unique constraint) and book the new one; on conflict keep the old booking.
6. Cancel: set `status='cancelled'` (slot is freed because availability filters cancelled rows).

## Tasks & Steps

1. Write the pure engine + types; no IO, no clock.
2. Unit-test: normal day, boundary (`duration+buffer == remaining`), past slot, day off,
   existing booking, crossing close, DST-safe arithmetic in Cairo.
3. Implement `createBooking` and a conflict test that fires two inserts and asserts exactly one
   row survives.
4. Implement reschedule/cancel with the same guard.
5. Wire the three real routes; keep the response shapes from Phase 3.
6. Seed a doctor with hours so members can test against real slots.

## MVP cut

If a real concurrent DB test is slow, keep the unit conflict simulation and one manual
two-browser check; the DB unique constraint is the real guarantee either way.

## Acceptance criteria

- [ ] Engine output matches working hours, duration, buffer, time off and bookings exactly.
- [ ] Two simultaneous bookings for one slot → exactly one succeeds (`409` on the other).
- [ ] Booking records the chosen `location_id` and a random `manage_token`.
- [ ] Reschedule frees the old slot and books the new one atomically.
- [ ] Cancel frees the slot.
- [ ] Invalid phone/age rejected with field errors.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
# manual: GET /api/availability?doctorId=<seed>&date=<today+1> returns real slots
```
