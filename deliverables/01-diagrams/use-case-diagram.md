# Use Case Diagram — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** Use Case Diagram and use case catalogue  
**Version:** 1.0 — 20 December 2026

## Diagram

**Rendered export:** [PNG](rendered/use-case-diagram.png) · [SVG](rendered/use-case-diagram.svg)

```mermaid
flowchart LR
    subgraph Actors["Actors"]
        guest["Patient<br/>(Guest)"]
        patient["Patient<br/>(Account)"]
        doctor["Doctor"]
        receptionist["Receptionist"]
        manager["Manager / Owner"]
        cron["Scheduler<br/>(Cron)"]
        resend["Email Service<br/>(Resend)"]
        groq["AI Service<br/>(Groq)"]
    end

    subgraph System["Klinic Platform — System Boundary"]
        uc_signup(["Sign up and validate subdomain"])
        uc_login(["Sign in with email magic link"])
        uc_onboard(["Complete onboarding wizard"])
        uc_publish(["Publish clinic page"])
        uc_view(["View public clinic page"])
        uc_book(["Book an appointment"])
        uc_manage(["View booking by manage link"])
        uc_resched(["Reschedule booking"])
        uc_cancel(["Cancel booking"])
        uc_ics(["Download calendar invite (.ics)"])
        uc_ai(["Ask clinic questions in AI chat"])
        uc_account(["View my bookings"])
        uc_dash(["View day calendar and bookings"])
        uc_walkin(["Add walk-in booking"])
        uc_block(["Block time slot"])
        uc_staff_cancel(["Cancel booking from dashboard"])
        uc_settings(["Manage profile, services, locations, hours"])
        uc_team(["Manage doctors and staff"])
        uc_analytics(["View simple analytics"])
        uc_csv(["Export bookings as CSV"])
        uc_privacy(["Read privacy policy"])
        uc_confirm(["Receive booking confirmation email"])
        uc_remind(["Receive 24h reminder email"])
    end

    guest --> uc_signup
    guest --> uc_login
    guest --> uc_view
    guest --> uc_book
    guest --> uc_manage
    guest --> uc_ai
    guest --> uc_privacy

    patient --> uc_login
    patient --> uc_account
    patient --> uc_manage
    patient --> uc_resched
    patient --> uc_cancel
    patient --> uc_ics
    patient --> uc_ai
    patient --> uc_book

    guest --> uc_resched
    guest --> uc_cancel
    guest --> uc_ics

    doctor --> uc_login
    doctor --> uc_onboard
    doctor --> uc_publish
    doctor --> uc_dash
    doctor --> uc_settings
    doctor --> uc_block
    doctor --> uc_staff_cancel

    receptionist --> uc_login
    receptionist --> uc_dash
    receptionist --> uc_walkin
    receptionist --> uc_block
    receptionist --> uc_staff_cancel

    manager --> uc_login
    manager --> uc_onboard
    manager --> uc_publish
    manager --> uc_dash
    manager --> uc_walkin
    manager --> uc_block
    manager --> uc_staff_cancel
    manager --> uc_settings
    manager --> uc_team
    manager --> uc_analytics
    manager --> uc_csv

    uc_book --> uc_confirm
    uc_book --> uc_ics
    uc_resched --> uc_ics
    uc_confirm --> resend
    cron --> uc_remind
    uc_remind --> resend
    uc_ai --> groq
    uc_book -.->|"include"| uc_manage
    uc_manage -.->|"include"| uc_resched
    uc_manage -.->|"include"| uc_cancel
    uc_onboard -.->|"include"| uc_publish
    uc_analytics -.->|"include"| uc_csv
    uc_team -.->|"extend"| uc_settings
```

> `include`/`extend` notes above are rendered as annotated links for readability; the textual catalogue below is the authoritative requirement mapping.

## Actors

| Actor | Type | Description |
|---|---|---|
| Patient (Guest) | Primary | Visitor who browses a clinic page, chats with the AI assistant, books without an account, and manages the booking through the tokenized link. |
| Patient (Account) | Primary | Optional patient who signs in by email magic link to see bookings across doctors. Guest flows remain available. |
| Doctor | Primary | Clinic staff member who owns a public profile, onboarding/settings, calendar, and blocks time. Sees only their own bookings. |
| Receptionist | Primary | Clinic staff member who runs the day: views calendar, adds walk-ins, blocks slots, and cancels bookings. |
| Manager / Owner | Primary | Clinic administrator who manages profile, services, locations, hours, doctors, staff, analytics, and exports. |
| Scheduler (Cron) | Secondary | Scheduled job that calls the protected reminder endpoint every hour (Vercel/GitHub Actions cron). |
| Email Service (Resend) | Secondary | External provider that delivers confirmation and reminder emails. |
| AI Service (Groq) | Secondary | External LLM provider used by the server for clinic Q&A; API key is server-only and calls are grounded in clinic data. |

## Use case catalogue

| ID | Use case | Primary actors | Summary | Main requirements |
|---|---|---|---|---|
| UC-01 | Sign up and validate subdomain | Guest | Doctor/clinic creates an owner account, chooses a unique non-reserved slug, signs in, and is redirected to onboarding. | FR-AUTH-01, FR-AUTH-02 |
| UC-02 | Sign in with email magic link | Guest, Patient, Staff | User requests a passwordless sign-in link and is routed by role after confirmation. | FR-AUTH-03, FR-AUTH-04 |
| UC-03 | Complete onboarding wizard | Doctor, Manager | Five steps: profile, one or more locations, service, working hours, review/publish. Progress is saved. | FR-ONB-01 to FR-ONB-05 |
| UC-04 | Publish clinic page | Doctor, Manager | Publish is blocked until profile, service, at least one location, and hours exist; activates the tenant page. | FR-ONB-04, FR-ONB-05 |
| UC-05 | View public clinic page | Guest | Displays doctor name, photo, specialty, bio, all locations with map links, weekly hours, contact, and booking CTA. Unknown slug shows 404. | FR-PAGE-01 to FR-PAGE-05 |
| UC-06 | Book an appointment | Guest, Patient | Patient chooses date, slot, location (if multiple), enters name/phone/age (optional email), and receives an auto-confirmed booking. Concurrency protected by DB constraints. | FR-AVAIL-01 to FR-AVAIL-05, FR-BOOK-01 to FR-BOOK-09 |
| UC-07 | View booking by manage link | Guest, Patient | Opens a tokenized booking page without login; shows details and available actions. | FR-MANAGE-01, FR-MANAGE-02 |
| UC-08 | Reschedule booking | Guest, Patient | Picks a new available slot; old slot is freed atomically in the same update; conflict returns a clear error. | FR-MANAGE-03 |
| UC-09 | Cancel booking | Guest, Patient | Marks the booking cancelled; slot becomes bookable again; repeat cancel is idempotent. | FR-MANAGE-04, FR-MANAGE-05 |
| UC-10 | Download calendar invite (.ics) | Guest, Patient | Downloads an RFC 5545 calendar file for a confirmed booking from the confirmation or manage page. | FR-CAL-01 to FR-CAL-03 |
| UC-11 | Ask clinic questions in AI chat | Guest, Patient | Opens the floating chat widget on the public page and asks about doctors, services, locations, hours, or booking; receives grounded answers with safety guardrails and optional doctor card. | FR-AI-01 to FR-AI-08 |
| UC-12 | View my bookings | Patient | Signed-in patient sees bookings linked by account/email/phone across doctors. | FR-AUTH-05, FR-AUTH-06 |
| UC-13 | View day calendar and bookings | Doctor, Receptionist, Manager | Authenticated dashboard with date switcher, day calendar per doctor, booking list, and location filter. Tenant/role isolation via RLS. | FR-DASH-01 to FR-DASH-05 |
| UC-14 | Add walk-in booking | Receptionist, Manager | Creates a booking through dashboard; appears like an online booking and obeys conflict checks. | FR-DASH-06 |
| UC-15 | Block time slot | Doctor, Receptionist, Manager | Creates a blocked range that removes slots from public availability. | FR-DASH-07 |
| UC-16 | Cancel booking from dashboard | Doctor, Receptionist, Manager | Cancels a booking, freeing the slot. Role-checked. | FR-DASH-08 |
| UC-17 | Manage profile, services, locations, hours | Doctor, Manager | Edits clinic setup fields and settings; changes affect availability. | FR-SET-01 to FR-SET-04 |
| UC-18 | Manage doctors and staff | Manager | Adds/removes doctors and staff and assigns roles (owner, manager, receptionist, doctor). | FR-SET-05, FR-SET-06 |
| UC-19 | View simple analytics | Manager, Doctor | Shows today/week/month bookings, cancellation rate, upcoming count, per-doctor load, and per-location split; role-scoped. | FR-AN-01 to FR-AN-05 |
| UC-20 | Export bookings as CSV | Manager | Downloads bookings for a date range with safe CSV escaping and no medical data. | FR-AN-06, FR-AN-07 |
| UC-21 | Read privacy policy | Guest | Opens `/privacy` explaining data collected, purpose, processors, retention, and patient rights. | FR-PRIV-01 to FR-PRIV-03 |
| UC-22 | Receive booking confirmation email | Guest, Patient | Confirmation email sent once after booking with doctor, date/time, booked location address, and manage link. | FR-REMIND-01, FR-REMIND-02 |
| UC-23 | Receive 24h reminder email | Guest, Patient | Scheduler sends one reminder 23–25 hours before a confirmed booking with Confirm/Cancel links and booked location address. | FR-REMIND-03 to FR-REMIND-07 |

## Scope notes

- Included in Phase 2 final delivery: AI clinic Q&A chatbot, live Resend email delivery, simple analytics + CSV export, `.ics` calendar download, privacy page/PDPL documentation, SRS/UML, full E2E/CI.
- Deliberately excluded (out of scope for both phases): medical records/EMR, prescriptions, insurance claims, telemedicine, inventory, payments/deposits, reviews, waitlist, WhatsApp/SMS, Arabic/RTL, custom domains.
- The **Platform Administrator** role (creating/suspending tenants) exists in the product vision but is not part of the delivered UI flows in this release; tenant `status` (`pending`, `active`, `suspended`) is enforced by the public availability/booking queries.
