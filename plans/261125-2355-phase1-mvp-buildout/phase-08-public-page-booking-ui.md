---
phase: 8
title: "Public page + booking + manage UI"
status: pending
priority: P0
effort: "7h"
dependencies: [3, 4, 5]
owner: "Abanob Reda"
issues: ["#20", "#12", "#13"]
branch: "feat/public-doctor-page"
---

# Phase 8: Public page + booking + manage UI

## Goal

Give the patient the whole visit: open the doctor's page, see real free slots, pick a location
and a time, book in under a minute, and manage the booking later by link — without an account.

## Files to Create / Modify

- Modify: `src/app/s/[slug]/page.tsx` — render the resolved template + data
- Modify: `src/features/tenant-page/templates/**` and `sections/**` — wire real data + `BookingCta`
- Create: `src/features/doctor-page/**` — page data/view helpers (no fetching duplication)
- Create: `src/features/booking/ui/**` — `SlotPicker`, `LocationPicker`, `BookingForm`,
  `ConfirmDialog`, `Confirmation`, `ManageBooking`
- Create: `src/app/s/[slug]/booking/[token]/page.tsx` — manage/reschedule/cancel
- Create: `src/app/s/[slug]/booking/[token]/confirmed/page.tsx` (or confirmation step)
- Create: `tests/e2e/booking.spec.ts` (run in Phase 11)
- Reuse: `src/features/availability/types.ts` + API shapes from Phase 3 (do not redeclare)

## Public page (#20)

- Content: doctor name, photo, specialty, bio; **all locations** with address + map link, default
  first; phone/contact for the default; weekly hours (read-only); primary CTA "Book an appointment".
- Theme/template come from the resolved tenant page (Spec 05). Content is tenant-editable only
  via settings/onboarding — this page just renders it.
- Secondary button "Not sure what to book?" opens the AI panel (wired in Phase 10; safe stub now).
- No prices, no reviews, no medical content. Unknown/inactive slug → 404.

## Booking flow (#12)

1. Date picker (next 30 days) → `GET /api/availability?doctorId&date` → render slots.
2. Pick a slot; if >1 location, pick a location (default preselected). Slot carries `locationId`.
3. Enter **name, phone, age** (all required, inline validation).
4. Confirm → `POST /api/bookings` → on `409` show "this slot was just taken" and refetch slots.
5. Confirmation screen: date, time, doctor, **location address**, and the manage link.
- Auto-confirmed; no payment; worked at 360px.

## Manage (#13)

- `/booking/<manage_token>` shows details without login.
- **Reschedule**: pick another free slot → `POST .../reschedule`; old slot frees atomically.
- **Cancel**: `POST .../cancel` → status cancelled; slot frees.
- Unknown/invalid token → friendly "booking not found". Cancelled token → read-only cancelled view.
- All under the tenant host so the page inherits the tenant preset.

## MVP cut

If `SlotPicker` is heavy, start with a simple date strip + time buttons (no month calendar).
Reschedule can reuse the same slot picker. Skip animations; ship correctness + address.

## Acceptance criteria

- [ ] Page shows profile, all locations (default first), hours, contact.
- [ ] Slots come from the real API and match the engine exactly.
- [ ] Two locations → patient picks one; booking stores and shows the right address.
- [ ] Double-booking shows a conflict and refreshes slots.
- [ ] Manage link works in a private window; reschedule frees old slot; cancel frees slot.
- [ ] 360px pass; English copy; no prices/reviews/medical content.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e -- booking
```
