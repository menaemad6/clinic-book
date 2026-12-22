# Class Diagram — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** High-level domain class diagram for the whole app  
**Version:** 2.0 — 22 December 2026

**Rendered export:** [PNG](rendered/class-diagram.png) · [SVG](rendered/class-diagram.svg)

```mermaid
classDiagram
    direction LR

    class Tenant {
        +UUID id
        +string name
        +string slug
        +string type
        +string status
    }

    class User {
        +UUID id
        +UUID tenant_id
        +string email
        +string role
        +UUID doctor_id
    }

    class Doctor {
        +UUID id
        +UUID tenant_id
        +string name
        +string specialty
        +string bio
        +string phone
    }

    class Location {
        +UUID id
        +UUID doctor_id
        +string name
        +string address
        +string phone
        +boolean is_default
    }

    class Service {
        +UUID id
        +UUID doctor_id
        +string name
        +int duration_min
        +boolean is_default
    }

    class WorkingHours {
        +UUID id
        +UUID doctor_id
        +UUID location_id
        +int weekday
        +time start_time
        +time end_time
    }

    class Patient {
        +UUID id
        +string name
        +string phone
        +string email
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
        +datetime start_at
        +datetime end_at
        +string status
        +string manage_token
    }

    class Reminder {
        +UUID id
        +UUID booking_id
        +string channel
        +datetime scheduled_at
        +datetime sent_at
    }

    Tenant "1" --> "*" User : has
    Tenant "1" --> "*" Doctor : has
    Tenant "1" --> "*" Booking : owns

    User "0..1" --> "0..1" Doctor : linked to

    Doctor "1" --> "*" Location : works at
    Doctor "1" --> "*" Service : offers
    Doctor "1" --> "*" WorkingHours : schedules
    Doctor "1" --> "*" Booking : receives

    Location "1" --> "*" Booking : hosts
    Service "1" --> "*" Booking : booked as
    Patient "0..1" --> "*" Booking : makes
    Booking "1" --> "*" Reminder : triggers
```

## Core entities
- **Tenant:** doctor or clinic account that owns all data.
- **User:** staff account with a role and optional linked doctor profile.
- **Doctor / Location / Service / WorkingHours:** clinic setup and availability rules.
- **Patient:** patient contact record; optional account link.
- **Booking:** one appointment at one location for one service, protected by database constraints and a `manage_token`.
- **Reminder:** confirmation and 24-hour reminder email tracking.
