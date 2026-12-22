# Sequence Diagram — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** High-level sequence diagram for the core booking flow  
**Version:** 2.0 — 22 December 2026

**Rendered export:** [PNG](rendered/sequence-diagram.png) · [SVG](rendered/sequence-diagram.svg)

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant App as Web App
    participant API as Next.js Server / API
    participant DB as Supabase
    participant Email as Email Service

    Patient->>App: Open clinic page
    App->>API: Request availability for date
    API->>DB: Load doctor, hours, time off and bookings
    DB-->>API: Clinic schedule data
    API-->>App: Available time slots
    App-->>Patient: Show clinic page and slots

    Patient->>App: Choose slot and enter details
    App->>API: Submit booking
    API->>DB: Validate slot and save booking atomically
    DB-->>API: Confirmed booking and manage token
    API->>Email: Send booking confirmation
    Email-->>Patient: Confirmation email
    API-->>App: Booking confirmed
    App-->>Patient: Show confirmation and manage link

    Patient->>App: Open manage link and change booking
    App->>API: Request reschedule or cancel
    API->>DB: Update booking and free old slot
    DB-->>API: Updated booking
    API-->>App: Success response
    App-->>Patient: Show updated booking
```

## Flow summary
1. Patient views the clinic page; the server generates real slots from working hours, service duration, buffer, time off and existing bookings.
2. Patient books a slot; the database prevents double booking atomically.
3. The server stores reminder rows, sends the confirmation email and returns the private manage link.
4. Patient can reschedule or cancel through that link, freeing the old slot.
