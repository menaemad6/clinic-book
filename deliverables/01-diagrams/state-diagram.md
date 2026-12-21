# State Diagrams — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** State machine diagrams for the booking lifecycle and reminder delivery  
**Version:** 1.0 — 20 December 2026

**Rendered exports:** [Booking PNG](rendered/state-booking.png) / [SVG](rendered/state-booking.svg) · [Reminders PNG](rendered/state-reminders.png) / [SVG](rendered/state-reminders.svg) · [AI chat PNG](rendered/state-ai-chat.png) / [SVG](rendered/state-ai-chat.svg)

## 1. Booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> Confirmed : online booking or walk-in
    [*] --> Blocked : staff blocks a time range

    Confirmed --> Confirmed : reschedule to a new slot
    Confirmed --> Cancelled : cancel via manage link or dashboard
    Blocked --> Cancelled : cancel request with valid manage token

    Cancelled --> Cancelled : repeated cancel (idempotent)
    Cancelled --> [*]
    Blocked --> [*]

    note right of Confirmed
        Active booking blocks its slot.
        Database constraints prevent overlapping
        non-cancelled bookings for the doctor.
    end note

    note right of Cancelled
        Cancelled rows are excluded from the
        partial unique index and exclusion
        constraint; slots return to availability.
    end note

    note right of Blocked
        Blocked time appears on the clinic
        calendar and removes slots from public
        availability like an existing booking.
    end note
```

### Booking state transition table

| From | Event / Action | Guard / Rule | To |
|---|---|---|---|
| — | Create booking (public API or staff walk-in) | Valid service/location ownership, valid phone, age 0–120, slot available, DB insert succeeds | `confirmed` |
| — | Block time (dashboard) | Staff role allowed (`doctor`, `receptionist`, `manager`), interval does not overlap existing non-cancelled bookings | `blocked` |
| `confirmed` | Reschedule via manage token | Token valid, booking not cancelled/blocked, target slot available and fits duration + buffer | `confirmed` (new time) |
| `confirmed` | Cancel via manage token or dashboard | Token valid / staff role allowed | `cancelled` |
| `confirmed` | Repeat cancel | Idempotent | `confirmed` / `cancelled` (returns existing cancelled state) |
| `cancelled` | Repeat cancel / view manage page | Read-only; reschedule rejected with 409 | `cancelled` |
| `blocked` | Cancel with valid manage token | Service updates status; not surfaced in dashboard UI | `cancelled` |

## 2. Reminder and email delivery lifecycle

```mermaid
stateDiagram-v2
    [*] --> NotCreated : booking inserted
    NotCreated --> Scheduled : createBooking inserts confirmation and email reminder rows
    Scheduled --> ConfirmationAttempted : booking transaction completes and sendBookingConfirmation runs
    ConfirmationAttempted --> ConfirmationSent : Resend accepts email and sent_at is marked
    ConfirmationAttempted --> ConfirmationSkipped : no patient email (sent_at marked, skip logged)
    ConfirmationAttempted --> ConfirmationFailed : provider error after one retry (sent_at stays null)

    Scheduled --> ReminderDue : cron runs in 23-25h window before start_at
    ReminderDue --> ReminderSent : confirmed booking with patient email and Resend accepts
    ReminderDue --> ReminderSkipped : cancelled booking, outside window, or no patient email
    ReminderDue --> ReminderFailed : Resend error after one retry (sent_at stays null)

    ReminderFailed --> ReminderDue : next cron run may retry unsent row
    ConfirmationFailed --> [*]
    ReminderSent --> [*]
    ReminderSkipped --> [*]
```

## 3. AI chat request handling states (Phase 2)

```mermaid
stateDiagram-v2
    [*] --> Received : POST /api/ai/chat
    Received --> Rejected : rate limited or invalid body
    Received --> Emergency : emergency keyword matched
    Received --> Grounding : normal clinic question
    Grounding --> ModelCall : GROQ_API_KEY present
    Grounding --> Fallback : key missing
    ModelCall --> Validated : Groq returns valid JSON and allowed doctor ID
    ModelCall --> Fallback : timeout, HTTP error, or invalid JSON
    Emergency --> Responded
    Validated --> Responded : reply with optional suggestedDoctorId
    Fallback --> Responded : deterministic clinic FAQ reply
    Rejected --> [*]
    Responded --> [*]
```

## Notes

- Booking statuses are enforced by the Postgres enum `booking_status` (`confirmed`, `cancelled`, `blocked`).
- The public availability query excludes cancelled rows and treats blocked rows like busy intervals; the public booking insert cannot succeed on an overlapping range.
- `manage_token` is random (24 random bytes, base64url) and unique; it authorizes manage/reschedule/cancel/calendar access without login.
- Reminder rows use `unique (booking_id, channel)` to guarantee at most one confirmation and one email reminder per booking; `sent_at` is the idempotency marker.
- No medical records, diagnosis, prescriptions, or medical notes are stored in any state.
