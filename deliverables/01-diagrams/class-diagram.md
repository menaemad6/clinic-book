# Class Diagram — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** Domain class diagram (entities, enums, and service layer)  
**Version:** 1.0 — 20 December 2026

## Diagram

**Rendered export:** [PNG](rendered/class-diagram.png) · [SVG](rendered/class-diagram.svg)

```mermaid
classDiagram
    direction LR

    class Tenant {
        +UUID id
        +string name
        +string slug
        +TenantType type
        +TenantStatus status
        +datetime created_at
        +datetime updated_at
        +isActive() bool
    }

    class User {
        +UUID id
        +UUID tenant_id
        +string email
        +UserRole role
        +UUID doctor_id
        +datetime created_at
    }

    class Doctor {
        +UUID id
        +UUID tenant_id
        +string name
        +string specialty
        +string bio
        +string photo_url
        +string phone
        +datetime created_at
    }

    class Location {
        +UUID id
        +UUID tenant_id
        +UUID doctor_id
        +string name
        +string address
        +string map_url
        +string phone
        +boolean is_default
        +datetime created_at
    }

    class Service {
        +UUID id
        +UUID tenant_id
        +UUID doctor_id
        +string name
        +int duration_min
        +boolean is_default
        +datetime created_at
    }

    class WorkingHours {
        +UUID id
        +UUID tenant_id
        +UUID doctor_id
        +UUID location_id
        +int weekday
        +time start_time
        +time end_time
    }

    class TimeOff {
        +UUID id
        +UUID tenant_id
        +UUID doctor_id
        +date date
        +string reason
    }

    class Patient {
        +UUID id
        +UUID auth_user_id
        +string name
        +string phone
        +string email
        +datetime created_at
    }

    class Booking {
        +UUID id
        +UUID tenant_id
        +UUID doctor_id
        +UUID location_id
        +UUID service_id
        +UUID patient_id
        +string patient_name
        +string phone
        +int age
        +timestamptz start_at
        +timestamptz end_at
        +BookingStatus status
        +string manage_token
        +datetime created_at
        +isActive() bool
        +cancel() void
        +reschedule(startAt, endAt) void
    }

    class Reminder {
        +UUID id
        +UUID tenant_id
        +UUID booking_id
        +string channel
        +timestamptz scheduled_at
        +timestamptz sent_at
        +isDue(now) bool
        +markSent(at) void
    }

    class TenantPage {
        +UUID tenant_id
        +string headline
        +string subheadline
        +string cta_label
        +string about
        +string logo_url
        +string hero_image_url
        +string gallery_urls
        +string preset_id
        +string template_id
        +int revision
        +datetime created_at
        +datetime updated_at
    }

    class TenantType {
        <<enumeration>>
        doctor
        clinic
    }

    class TenantStatus {
        <<enumeration>>
        pending
        active
        suspended
    }

    class UserRole {
        <<enumeration>>
        owner
        manager
        receptionist
        doctor
    }

    class BookingStatus {
        <<enumeration>>
        confirmed
        cancelled
        blocked
    }

    class AvailabilityEngine {
        <<service>>
        +generateSlots(input) SlotList
        +findSlot(slots, startAt, locationId) Slot
    }

    class BookingService {
        <<service>>
        +createBooking(input) BookingResult
        +getBookingDetails(token) BookingDetails
        +rescheduleBooking(token, startAt) BookingResult
        +cancelBooking(token) BookingResult
    }

    class EmailService {
        <<service>>
        +sendEmail(message) EmailResult
        +sendBookingConfirmation(bookingId) void
        +sendDueReminders(now) ReminderRun
    }

    class AiChatService {
        <<service>>
        +chat(tenantId, messages) ChatReply
    }

    class AnalyticsService {
        <<service>>
        +getSummary(tenantId, range, viewer) AnalyticsSummary
        +exportBookingsCsv(tenantId, range, viewer) string
    }

    class CalendarService {
        <<service>>
        +buildIcs(booking) string
    }

    Tenant "1" --> "*" User : has
    Tenant "1" --> "0..1" TenantPage : has
    Tenant "1" --> "*" Doctor : employs
    Tenant "1" --> "*" Location : owns
    Tenant "1" --> "*" Service : defines
    Tenant "1" --> "*" WorkingHours : defines
    Tenant "1" --> "*" TimeOff : records
    Tenant "1" --> "*" Booking : contains
    Tenant "1" --> "*" Reminder : tracks
    Tenant ..> TenantType : typed by
    Tenant ..> TenantStatus : has

    User ..> UserRole : has
    User "0..1" --> "0..1" Doctor : linked to

    Doctor "1" --> "*" Location : practices at
    Doctor "1" --> "*" Service : offers
    Doctor "1" --> "*" WorkingHours : works
    Doctor "1" --> "*" TimeOff : takes
    Doctor "1" --> "*" Booking : receives

    Location "0..1" --> "*" WorkingHours : scoped to
    Location "1" --> "*" Booking : hosts

    Service "1" --> "*" Booking : booked as

    Patient "0..1" --> "*" Booking : makes

    Booking "1" --> "*" Reminder : schedules
    Booking ..> BookingStatus : has

    BookingService ..> Booking : manages
    BookingService ..> AvailabilityEngine : uses
    BookingService ..> EmailService : triggers
    AvailabilityEngine ..> WorkingHours : reads
    AvailabilityEngine ..> TimeOff : checks
    AvailabilityEngine ..> Booking : excludes
    EmailService ..> Reminder : updates
    AiChatService ..> Tenant : grounds on
    AnalyticsService ..> Booking : aggregates
    CalendarService ..> Booking : renders

    note for Booking "DB guards: unique (doctor_id, start_at) partial index where status <> 'cancelled'; exclusion constraint on (doctor_id, tstzrange(start_at, end_at)) where status <> 'cancelled'."
    note for WorkingHours "weekday 0-6; end_time > start_time; unique (doctor_id, weekday, start_time). location_id null means shared across locations."
    note for Reminder "unique (booking_id, channel); channels: confirmation and email (24h reminder)."
```

## Class and relationship notes

| Element | Responsibility |
|---|---|
| `Tenant` | Clinic or solo doctor account; owns all tenant-scoped rows; `status` gates public availability/booking. |
| `User` | Staff/owner/doctor login profile linked to an auth user and a tenant; `doctor_id` links doctor-role staff to a doctor row. |
| `Doctor` | Public profile and owner of locations, services, working hours, time off, and bookings. |
| `Location` | Practice branch with address/map/phone; one location is default; a booking stores exactly one location. |
| `Service` | Visit type with duration (5–240 min) and default flag; one default per doctor in practice. |
| `WorkingHours` | Weekly opening intervals in `Africa/Cairo`; location-specific rows override shared rows for that weekday. |
| `TimeOff` | Full-day doctor absence; suppresses slot generation for that date. |
| `Patient` | Optional de-duplicated patient identity by phone; may be linked to a Supabase auth user. |
| `Booking` | Appointment (confirmed), cancelled appointment, or staff-blocked interval (`blocked`). Holds tokenized manage link and booking metadata only (no medical data). |
| `Reminder` | Idempotency and scheduling table for confirmation and 24h reminder emails (`sent_at` marks sent/skipped). |
| `TenantPage` | Optional page presentation metadata (headline, about, hero/gallery, preset/template IDs, revision). |
| `AvailabilityEngine` | Pure slot generator: working hours + duration + 5-minute buffer + time off + existing bookings + current time. |
| `BookingService` | Validates service/location ownership, normalizes Egyptian phone, computes slot, inserts atomically, creates reminder rows, triggers confirmation email, and handles reschedule/cancel. |
| `EmailService` | Sends email through Resend once, retries once, and updates reminder idempotency rows; skipped without a key. |
| `AiChatService` | Grounds prompts on tenant doctors/services/locations/hours, calls Groq server-side, validates structured response, enforces safety/emergency rules, and falls back deterministically. |
| `AnalyticsService` | Tenant/role-scoped aggregation for dashboard KPIs, cancellation rate, per-doctor load, per-location split, and safe CSV export. |
| `CalendarService` | Builds RFC 5545 `.ics` content for a confirmed booking from the tokenized route. |

## Integrity and security invariants

- Every tenant-owned table carries `tenant_id` and has RLS policies scoped by tenant.
- `bookings` prevents double booking with both a partial unique index on `(doctor_id, start_at)` and an exclusion constraint on overlapping `tstzrange(start_at, end_at)`, both filtered to `status <> 'cancelled'`.
- Booking stores only `patient_name`, `phone`, `age`, optional email, service, location, time, status, and `manage_token` — never diagnosis, prescriptions, or medical notes.
- Service-role Supabase client is server-only; browser receives only public Supabase URL/anon key.
- AI provider calls happen only in server route handlers; API keys are never exposed to the client.
