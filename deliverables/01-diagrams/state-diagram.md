# State Diagram — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** High-level booking state diagram for the whole app  
**Version:** 2.0 — 22 December 2026

**Rendered export:** [PNG](rendered/state-diagram.png) · [SVG](rendered/state-diagram.svg)

```mermaid
stateDiagram-v2
    [*] --> Confirmed : Online booking or walk-in
    [*] --> Blocked : Staff blocks time
    Confirmed --> Confirmed : Reschedule
    Confirmed --> Cancelled : Cancel booking
    Cancelled --> [*]
    Blocked --> [*]
```

## States
- **Confirmed:** booking is active and holds its time slot.
- **Blocked:** staff-blocked time that is not bookable by patients.
- **Cancelled:** booking is cancelled and the slot becomes available again.

## Main transitions
- A new online booking or walk-in enters **Confirmed**.
- Staff can block a time range, entering **Blocked**.
- Rescheduling keeps the booking **Confirmed** at a new time.
- Cancelling moves a confirmed booking to **Cancelled** and frees the slot.
