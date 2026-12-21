# Spec 02 — Public Doctor Page & Booking

**Owner:** Abanob Reda.

## Purpose

A patient opens a doctor's page, sees real free times, and books an appointment in under a minute.

## Public page (`<slug>.<domain>`)

### Content
- Doctor name, photo, specialty, bio.
- **All locations** with address and map link; the default location is shown first.
- Phone / contact button for the default location.
- Weekly working hours (read-only).
- Primary CTA: "Book an appointment".

### Rules
- No prices. No reviews. No medical content.
- English only in Phase 1.
- Mobile first.
- Resolve the tenant from the subdomain in one middleware file.
- Unknown slug → 404 page.

## Availability engine

### Input
- Working hours for the doctor.
- Service duration (minutes).
- Fixed 5-minute buffer after each appointment.
- Time off dates.
- Existing confirmed bookings.
- Current time (Africa/Cairo).

### Output
- Free slots for the next **30 days**, per doctor.

### Rules
- A slot is bookable only if the full appointment + buffer fits inside working hours.
- Past slots are hidden.
- Same-day booking allowed. No minimum notice.
- One patient per slot.
- Service duration crossing closing time → slot not generated.
- A day off → no slots.
- Existing booking or block → slot removed.

## Booking flow

1. Patient picks a date.
2. Patient picks a free slot.
3. If the doctor has more than one location, patient picks the location (the default is preselected).
4. Patient enters: **name, phone, age** (all required).
5. Patient confirms.
6. Booking is created with status `confirmed`, a `location_id`, and a random `manage_token`.
7. Confirmation screen shows date, time, doctor, location address, and the manage link.

### Rules
- Auto-confirmed. No clinic approval step.
- No online payment; patient pays at the clinic.
- A confirmation email is sent after booking (implemented in Spec 03).
- Phone must be an Egyptian mobile format, normalized to E.164.
- Age must be 0–120.
- **Atomic write**: a unique constraint on `(doctor_id, start_at)` prevents double-booking. On conflict, show "this slot was just taken" and refresh slots.
- A booking always belongs to exactly one location.

## Calendar download

- The confirmation screen offers an **Add to Calendar** download using the booking manage link.
- The manage screen shows the link only while the booking is confirmed.
- If the download fails, the screen displays a retry message. Downloads require the pending backend route.
- A download should reflect the latest appointment time and location after rescheduling. Cancelled and blocked bookings should not be offered as active events.

### Backend integration proposal

Mena will implement `GET /api/bookings/[token]/calendar` and the backend calendar generation utility and tests. The frontend expects a `text/calendar` response and saves it as `appointment.ics`. The backend should export only confirmed bookings using the latest appointment details, without patient personal information. Actual downloads remain unavailable until the backend implementation is merged. The calendar utility and its seven tests are intentionally excluded from this frontend PR because they belong to the backend owner.

## Optional patient account

- Booking never requires an account.
- A patient may create an account with an email magic link to:
  - see their bookings across doctors
  - reschedule/cancel from the account
- If the email or phone matches an existing booking, the booking appears in the account.
- Guest manage links keep working even for account holders.

## Manage booking (`/booking/<manage_token>`)

- Shows booking details without login.
- **Reschedule**: pick another free slot; the old slot is freed in the same transaction.
- **Cancel**: sets status `cancelled`; the slot is freed.
- Free and unlimited in Phase 1.
- Invalid or unknown token → friendly "booking not found" page.

## Data touched

`doctors`, `locations`, `services`, `working_hours`, `time_off`, `patients`, `bookings`.

## Acceptance criteria

- [ ] Slots match working hours, duration, buffer, time off, and existing bookings exactly.
- [ ] Two patients cannot book the same slot.
- [ ] A booking appears on the clinic dashboard immediately.
- [ ] A booking records the chosen location.
- [ ] Reschedule frees the old slot and books the new one atomically.
- [ ] Cancel frees the slot.
- [ ] Manage link works without login.
- [ ] An optional account shows the patient's bookings.
- [ ] Page and flow work on a 360px phone.

## Edge cases

- Slot taken between view and submit → conflict message + refreshed slots.
- Booking exactly at closing time minus buffer → rejected.
- Time off added after a booking exists → existing booking stays; new slots on that day disappear.
- Location deleted after a booking exists → blocked by the delete rule in Spec 01.
- Invalid phone → inline error.
- Token reused after cancel → read-only cancelled view.
- Account email matches several bookings with the same phone → all are linked.

## Out of scope

Payments, deposits, waitlist, reviews, telemedicine, patient medical history.

## Tests

- Unit: slot generation (normal day, boundary, buffer, day off, existing booking).
- Unit: phone normalization and age validation.
- Integration: concurrent booking of the same slot → exactly one succeeds.
- Integration: booking stores the selected location.
- E2E: book with 2 locations → confirmation shows the right address.
- E2E: book → reschedule → cancel.
- E2E: create account → see booking.
