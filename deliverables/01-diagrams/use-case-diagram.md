# Use Case Diagram — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** High-level use case diagram for the whole app  
**Version:** 2.0 — 22 December 2026

**Rendered export:** [PNG](rendered/use-case-diagram.png) · [SVG](rendered/use-case-diagram.svg)

```mermaid
flowchart LR
    subgraph Actors["Actors"]
        patient["Patient"]
        staff["Clinic Staff<br/>(Doctor, Receptionist, Manager)"]
    end

    subgraph System["Klinic Platform"]
        uc_page(["View clinic page"])
        uc_book(["Book appointment"])
        uc_manage(["Manage booking"])
        uc_ai(["Ask AI assistant"])
        uc_onboard(["Sign up and set up clinic"])
        uc_dashboard(["Manage clinic dashboard"])
        uc_analytics(["View analytics and export CSV"])
        uc_emails(["Receive notifications"])
    end

    subgraph External["External Services"]
        email["Email Service"]
        ai["AI Service"]
    end

    patient --> uc_page
    patient --> uc_book
    patient --> uc_manage
    patient --> uc_ai
    patient --> uc_emails

    staff --> uc_onboard
    staff --> uc_dashboard
    staff --> uc_analytics
    staff --> uc_manage

    uc_book --> email
    uc_emails --> email
    uc_ai --> ai
```

## Actors
- **Patient:** views a clinic page, uses the AI assistant, books an appointment, manages it via the private link, and receives emails.
- **Clinic Staff:** doctors, receptionists and managers who set up the clinic page, manage the day dashboard, analytics, settings and team.

## Main use cases
- View clinic page and real availability
- Book an appointment
- Manage booking (reschedule / cancel)
- Ask the AI clinic assistant
- Sign up and onboard a clinic
- Manage clinic dashboard, settings and team
- View simple analytics and export CSV
- Receive booking confirmation and reminder emails
