# Spec 03 — Clinic Dashboard & Reminders

**Owner:** Andrew Nagy (dashboard) + Mena (confirmation email + reminders).

## Purpose

Give the clinic one screen to run the day: see bookings, add walk-ins, block time, and let email reminders reduce no-shows.

## Access

- Auth required. Roles: `doctor`, `receptionist`, `manager`.
- Every query is filtered by `tenant_id` via RLS.
- A doctor sees only their own calendar; receptionist and manager see the clinic calendar.

## Dashboard (`/dashboard`)

### Views
- **Day calendar** (default): one column per doctor, bookings as blocks.
- Date switcher (previous / next day / today).
- **Booking list** for the selected day: time, patient name, phone, age, service, location, status.
- Location filter (default: all locations).

### Actions
| Action | Who | Rule |
|---|---|---|
| Cancel booking | doctor, receptionist, manager | Frees the slot |
| Add walk-in | receptionist, manager | Creates a booking with patient name, phone, age, location |
| Block a slot | doctor, receptionist, manager | Prevents new bookings |
| Edit profile/services/locations/hours | doctor, manager | Opens the same fields as onboarding |
| Add/remove doctor | manager | Adds a doctor page under the clinic |
| Add/remove staff | manager | Assigns receptionist/manager roles |

### Rules
- Walk-ins appear exactly like online bookings.
- Blocked time is visible but not bookable.
- No prices, no payment, no medical notes on any booking.
- Mobile-friendly (staff often use a phone).

## Booking confirmation email

### Trigger
- Sent immediately after a booking is created.

### Content
- Doctor, date, time, the booking's **location address**, and the manage link.

### Rules
- Sent once per booking.
- Email failure is logged and retried once.
- A cancelled booking keeps its confirmation email; the manage link shows the cancelled state.

## Reminders

### Trigger
- A scheduled job runs hourly (Supabase cron or Vercel cron).

### Logic
1. Find `confirmed` bookings starting in **23–25 hours**.
2. Skip bookings already reminded or cancelled.
3. Send one email containing: doctor, date, time, **the booking's location address**, and two links — **Confirm** and **Cancel**.
4. Mark `reminders.sent_at`.

### Rules
- Email only in Phase 1.
- One reminder per booking.
- Links use the booking's `manage_token`.
- The address is always the booking's location, not another branch.
- Cancelled bookings are never reminded.
- Email failure is logged and retried once.

## Data touched

`bookings`, `doctors`, `locations`, `services`, `working_hours`, `time_off`, `users`, `reminders`.

## Acceptance criteria

- [ ] Dashboard shows only the current tenant's bookings.
- [ ] A doctor cannot see another doctor's bookings.
- [ ] A walk-in appears in the calendar immediately.
- [ ] A blocked slot cannot be booked from the public page.
- [ ] A confirmation email is sent once when a booking is created.
- [ ] The reminder email shows the address of the booking's location.
- [ ] A reminder email is sent exactly once, 24h before.
- [ ] The reminder links confirm and cancel correctly.

## Edge cases

- Booking created less than 24h before its time → no reminder.
- Job runs twice → no duplicate email.
- Cancelled after reminder → link shows cancelled state.
- Doctor has several locations → the reminder uses the booked one.
- Time zone: all comparisons in Africa/Cairo.
- Email provider down → retry once, then log.

## Out of scope

Payments, analytics, CSV export, WhatsApp/SMS, waitlist, reviews, medical records.

## Tests

- Integration: RLS — tenant A cannot read tenant B rows.
- Integration: walk-in creation.
- Integration: block prevents booking.
- Integration: confirmation email is triggered on booking.
- Unit: reminder window selection.
- Unit: reminder uses the booking's location address.
- E2E (Leader): reminder link confirm/cancel, booking + dashboard flows.
