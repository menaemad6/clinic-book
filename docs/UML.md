# UML — Klinic

Diagrams for the [SRS](SRS.md), written in [Mermaid](https://mermaid.js.org/) so they render on GitHub. They follow the current schema (`supabase/migrations/**`), API contracts (`AGENTS.md` §11, `src/server/api/schemas.ts`) and specs (`docs/specs/**`). Requirement IDs (e.g. `FR-BKG-4`) refer to the SRS.

**Contents**

1. [Use case diagram](#1-use-case-diagram)
2. [ER diagram](#2-er-diagram)
3. [Sequence diagrams](#3-sequence-diagrams)
4. [Architecture / component diagram](#4-architecture--component-diagram)
5. [Booking state diagram](#5-booking-state-diagram)

---

## 1. Use case diagram

Mermaid has no native use-case diagram. Actors are shown as rounded nodes on the left, the system boundary is the `Klinic` subgraph, and use cases are stadium shapes. A dotted arrow is an `«include»` relation, and the staff roles form an inheritance chain (Owner ▷ Manager ▷ Receptionist).

```mermaid
flowchart LR
  guest(["👤 Patient (guest)"])
  account(["👤 Patient (account)"])
  doctor(["👤 Doctor"])
  recep(["👤 Receptionist"])
  manager(["👤 Manager"])
  owner(["👤 Owner"])
  admin(["👤 Platform admin"])
  cron(["⏱ Scheduler (GitHub Actions)"])

  account -. "is a" .-> guest
  manager -. "is a" .-> recep
  owner -. "is a" .-> manager

  subgraph Klinic["Klinic system"]
    direction TB
    subgraph Public["Public"]
      uc_land(["View landing page"])
      uc_page(["View clinic page"])
      uc_chat(["Ask AI clinic assistant"])
      uc_slots(["See free slots"])
      uc_book(["Book appointment"])
      uc_manage(["Reschedule / cancel by link"])
      uc_ics(["Add to calendar (.ics)"])
      uc_privacy(["Read privacy policy"])
      uc_mine(["See my bookings"])
    end
    subgraph Clinic["Clinic dashboard"]
      uc_signup(["Sign up and onboard"])
      uc_publish(["Publish page"])
      uc_login(["Sign in by email link"])
      uc_day(["View day calendar"])
      uc_walkin(["Add walk-in"])
      uc_block(["Block time"])
      uc_cancel(["Cancel booking (planned, FR-DSH-6)"])
      uc_stats(["View analytics"])
      uc_csv(["Export bookings CSV"])
      uc_settings(["Edit profile, service, locations, hours"])
      uc_team(["Manage doctors and staff"])
    end
    subgraph Platform["Platform"]
      uc_remind(["Send 24h reminders"])
      uc_confirm(["Send confirmation email"])
      uc_tenant(["Activate / suspend tenant"])
    end
  end

  guest --> uc_land & uc_page & uc_chat & uc_book & uc_manage & uc_ics & uc_privacy
  account --> uc_mine
  doctor --> uc_login & uc_day & uc_block & uc_cancel & uc_stats & uc_csv
  recep --> uc_login & uc_day & uc_walkin & uc_block & uc_cancel & uc_stats & uc_csv
  manager --> uc_settings & uc_team
  owner --> uc_signup & uc_publish
  admin --> uc_tenant
  cron --> uc_remind

  uc_book -. "«include»" .-> uc_slots
  uc_book -. "«include»" .-> uc_confirm
  uc_manage -. "«include»" .-> uc_slots
  uc_walkin -. "«include»" .-> uc_day
```

| Actor | Scope (SRS §2.3) |
|---|---|
| Doctor | Own bookings only (RLS + explicit filter) |
| Receptionist | Whole clinic: day, walk-ins, block, cancel, analytics |
| Manager / Owner | Receptionist rights plus settings and team. The owner also onboards and publishes. |
| Platform admin | Supabase console only: sets `tenants.status` |

---

## 2. ER diagram

All 11 tables in `public`. Every tenant-owned table carries `tenant_id` and has RLS (NFR-SEC-1). `auth_users` is Supabase's `auth.users`. Constraints that the ER notation cannot show are listed below the diagram.

```mermaid
erDiagram
  auth_users ||--o| users : "is staff"
  auth_users ||--o| patients : "may own"
  tenants ||--|{ users : "has staff"
  tenants ||--o{ doctors : employs
  tenants ||--o| tenant_pages : "has page"
  tenants ||--o{ locations : owns
  tenants ||--o{ services : owns
  tenants ||--o{ working_hours : owns
  tenants ||--o{ time_off : owns
  tenants ||--o{ bookings : owns
  tenants ||--o{ reminders : owns
  doctors |o--o{ users : "doctor login"
  doctors ||--o{ locations : "works at"
  doctors ||--o{ services : offers
  doctors ||--o{ working_hours : keeps
  doctors ||--o{ time_off : takes
  doctors ||--o{ bookings : sees
  locations |o--o{ working_hours : "hours at"
  locations ||--o{ bookings : "booked at"
  services ||--o{ bookings : "booked as"
  patients |o--o{ bookings : makes
  bookings ||--o{ reminders : "notified by"

  tenants {
    uuid id PK
    text name
    text slug UK "subdomain"
    tenant_type type "doctor | clinic"
    tenant_status status "pending | active | suspended"
    timestamptz created_at
    timestamptz updated_at
  }
  users {
    uuid id PK, FK "auth.users.id"
    uuid tenant_id FK
    text email
    user_role role "owner | manager | receptionist | doctor"
    uuid doctor_id FK "nullable"
    timestamptz created_at
  }
  doctors {
    uuid id PK
    uuid tenant_id FK
    text name
    text specialty
    text bio
    text photo_url
    text phone
    timestamptz created_at
  }
  locations {
    uuid id PK
    uuid tenant_id FK
    uuid doctor_id FK
    text name
    text address
    text map_url
    text phone
    boolean is_default
    timestamptz created_at
  }
  services {
    uuid id PK
    uuid tenant_id FK
    uuid doctor_id FK
    text name
    int duration_min "5..240"
    boolean is_default
    timestamptz created_at
  }
  working_hours {
    uuid id PK
    uuid tenant_id FK
    uuid doctor_id FK
    uuid location_id FK "nullable"
    smallint weekday "0..6"
    time start_time
    time end_time "> start_time"
  }
  time_off {
    uuid id PK
    uuid tenant_id FK
    uuid doctor_id FK
    date date
    text reason
  }
  patients {
    uuid id PK
    uuid auth_user_id FK "nullable"
    text name
    text phone "E.164"
    text email "nullable"
    timestamptz created_at
  }
  bookings {
    uuid id PK
    uuid tenant_id FK
    uuid doctor_id FK
    uuid location_id FK
    uuid service_id FK
    uuid patient_id FK "nullable"
    text patient_name
    text phone "E.164"
    smallint age "0..120"
    timestamptz start_at
    timestamptz end_at "> start_at"
    booking_status status "confirmed | cancelled | blocked"
    text manage_token UK
    timestamptz created_at
  }
  reminders {
    uuid id PK
    uuid tenant_id FK
    uuid booking_id FK
    text channel "confirmation | email"
    timestamptz scheduled_at
    timestamptz sent_at "null until handled"
  }
  tenant_pages {
    uuid tenant_id PK, FK
    text headline
    text subheadline
    text cta_label
    text about
    text logo_url
    text hero_image_url
    text_array gallery_urls "max 6"
    text preset_id
    text template_id
    int revision
    timestamptz created_at
    timestamptz updated_at
  }
```

**Constraints and indexes not shown above**

| Table | Constraint | Purpose |
|---|---|---|
| `bookings` | `bookings_doctor_slot_uidx` unique `(doctor_id, start_at) where status <> 'cancelled'` | No two active rows at the same start (FR-BKG-4) |
| `bookings` | `bookings_no_overlap` exclude using gist `(doctor_id =, tstzrange(start_at, end_at) &&) where status <> 'cancelled'` | No overlapping active rows, blocks included |
| `bookings` | index `(tenant_id, start_at)` | Dashboard, analytics, export |
| `reminders` | unique `(booking_id, channel)` | Idempotent confirmation and reminder (FR-REM-3) |
| `working_hours` | unique `(doctor_id, weekday, start_time)` | One period start per weekday |
| `time_off` | unique `(doctor_id, date)` | One day-off row per date |
| `tenants` | unique `slug` | Subdomain uniqueness (FR-AUTH-2) |

---

## 3. Sequence diagrams

### 3.1 Availability lookup → booking with conflict

Two patients pick the same slot. The database constraint decides the winner (FR-AVL, FR-BKG-4).

```mermaid
sequenceDiagram
  autonumber
  actor A as Patient A
  actor B as Patient B
  participant UI as Booking form (browser)
  participant AV as GET /api/availability
  participant BK as POST /api/bookings
  participant ENG as Availability engine (pure)
  participant DB as Supabase Postgres
  participant EM as Resend

  A->>UI: Pick date
  UI->>AV: doctorId, date
  AV->>DB: doctor, active tenant, service, locations, hours, time off, active bookings/blocks
  DB-->>AV: rows
  AV->>ENG: generateSlots(hours, duration, 5 min buffer, time off, bookings, now)
  ENG-->>AV: slots
  AV-->>UI: 200 { slots[] }
  Note over A,B: Both patients choose 10:00 at the same location

  par Patient A submits
    A->>BK: { doctorId, serviceId, locationId, startAt, patient }
  and Patient B submits
    B->>BK: same startAt
  end

  BK->>BK: rate limit (20/min/IP) + zod validation
  BK->>DB: load service + location (same doctor, same tenant)
  BK->>BK: normalize Egyptian phone to E.164
  BK->>ENG: recompute slots server-side, findSlot(startAt, locationId)
  BK->>DB: upsert patient by phone

  BK->>DB: INSERT booking A (status confirmed, manage_token)
  DB-->>BK: OK
  BK->>DB: INSERT reminders (confirmation now, email at start-24h)
  BK->>EM: send confirmation (retry once)
  BK-->>A: 201 { booking, manageToken }

  BK->>DB: INSERT booking B (same doctor, overlapping range)
  DB-->>BK: 23505 unique / 23P01 exclusion violation
  BK-->>B: 409 "This time was just taken. Pick another slot."
  B->>AV: refresh slots (10:00 no longer offered)
```

### 3.2 Reschedule / cancel via manage token

```mermaid
sequenceDiagram
  autonumber
  actor P as Patient
  participant MP as /booking/[token] page
  participant RS as POST /api/bookings/[token]/reschedule
  participant CN as POST /api/bookings/[token]/cancel
  participant AV as Availability engine
  participant DB as Supabase Postgres

  P->>MP: Open manage link
  MP->>DB: select booking by manage_token (service role)
  alt Unknown token
    DB-->>MP: none
    MP-->>P: "Booking not found" (no data leaked)
  else Found
    DB-->>MP: booking + doctor + location + service
    MP-->>P: details, Reschedule, Cancel, Add to calendar (if confirmed)
  end

  opt Reschedule
    P->>RS: { startAt }
    RS->>DB: load booking by token
    alt status is cancelled or blocked
      RS-->>P: 409 cannot be changed
    else confirmed
      RS->>AV: recompute free slots for the new day
      RS->>DB: UPDATE booking SET start_at, end_at (one row)
      alt Constraint violation
        DB-->>RS: 23505 / 23P01
        RS-->>P: 409 "That time was just taken"
      else OK
        RS->>DB: UPDATE reminders SET scheduled_at = start-24h WHERE channel='email' AND sent_at IS NULL
        RS-->>P: 200 { booking }
      end
    end
  end

  opt Cancel
    P->>CN: (no body)
    CN->>DB: load booking by token
    alt already cancelled
      CN-->>P: 200 { booking } (idempotent)
    else
      CN->>DB: UPDATE status = 'cancelled' WHERE status <> 'cancelled'
      Note right of DB: Partial unique index and exclusion constraint ignore cancelled rows, so the slot is free again
      CN-->>P: 200 { booking }
    end
  end
```

### 3.3 Reminder cron job → email

```mermaid
sequenceDiagram
  autonumber
  participant GH as GitHub Actions (hourly "Reminder job")
  participant CR as GET /api/cron/reminders
  participant DB as Supabase Postgres (service role)
  participant EM as Resend

  GH->>CR: Authorization: Bearer CRON_SECRET
  alt Missing or wrong secret
    CR-->>GH: 401 (503 in production if CRON_SECRET is unset)
  else Authorized
    CR->>DB: reminders WHERE channel='email' AND sent_at IS NULL AND scheduled_at within now ± 1h (limit 100)
    DB-->>CR: due rows + booking status/start
    loop each reminder
      alt booking not confirmed, or start not in 23–25h
        CR->>DB: SET sent_at = now (skipped)
      else no patient email
        CR->>DB: SET sent_at = now (skipped)
      else send
        CR->>EM: reminder (doctor, date, time, booked location address, confirm + cancel links)
        alt delivered (first try or one retry)
          CR->>DB: SET sent_at = now
        else failed twice
          Note over CR: logged, sent_at stays null for the operator to inspect
        end
      end
    end
    CR-->>GH: 200 { checked, sent, skipped, failed }
  end
  Note over GH,DB: Re-running is safe: handled rows have sent_at set, and (booking_id, channel) is unique
```

### 3.4 AI chat request → Groq with validation and fallback

```mermaid
sequenceDiagram
  autonumber
  actor P as Patient
  participant W as Ask Klinic widget
  participant API as POST /api/ai/chat
  participant AI as chatWithClinic (server)
  participant DB as Supabase Postgres
  participant G as Groq API

  P->>W: Type a question, press Enter
  W->>API: { tenantId, messages[≤10] }
  API->>API: rate limit (15/window/IP)
  API->>API: zod validation (user text ≤ 1000 chars)
  alt Invalid
    API-->>W: 400 { error, fieldErrors }
  else Valid
    API->>AI: chatWithClinic(tenantId, messages)
    AI->>DB: active tenant + doctors, services, locations, hours
    alt Tenant not active / unknown
      AI-->>API: "not available for booking right now"
    else Emergency keywords in the question
      AI-->>API: { emergency: true, suggestedDoctorId: null, reply: ER message }
      Note right of AI: Checked before any model call
    else Normal question
      AI->>G: grounded system prompt + messages (server key, 10 s timeout)
      alt Valid strict JSON
        G-->>AI: { reply, suggested_doctor_id, emergency }
        AI->>AI: parse, drop unknown doctor IDs, enforce emergency rules
      else Missing key / HTTP error / timeout / invalid JSON
        AI->>AI: deterministic fallback from clinic data
      end
      AI-->>API: { reply, suggestedDoctorId, emergency }
    end
    API-->>W: 200 { reply, suggestedDoctorId, emergency }
  end
  alt emergency
    W-->>P: Red ER banner, no booking button
  else suggestedDoctorId matches a doctor
    W-->>P: Typed reply + doctor card with "Book this"
  else
    W-->>P: Typed reply
  end
  Note over W: Always shows "booking assistant, not a diagnosis" + Privacy link
```

### 3.5 Analytics query / CSV export

```mermaid
sequenceDiagram
  autonumber
  actor S as Staff (doctor / receptionist / manager)
  participant PG as /dashboard/analytics (server component)
  participant EX as GET /api/dashboard/bookings/export
  participant Q as getViewer + getDashboardRange
  participant AG as Aggregation (pure)
  participant DB as Supabase Postgres (RLS, user session)

  S->>PG: Open Analytics (?range=month | 30d | custom&from&to)
  PG->>Q: getViewer()
  Q->>DB: auth.getUser + users(tenant_id, role, doctor_id)
  alt signed out
    PG-->>S: redirect /login
  else staff
    PG->>PG: resolveRange (Cairo days, ≤ 366 days)
    par bookings for range ∪ this week ∪ this month
      PG->>Q: getDashboardRange(viewer, from, to)
      Q->>DB: bookings WHERE tenant_id = viewer.tenant [AND doctor_id = own] (pages of 1000)
    and upcoming confirmed
      PG->>DB: count bookings WHERE status='confirmed' AND start_at ≥ now (head count)
    end
    PG->>AG: buildAnalytics(bookings, doctors, locations, range, today)
    AG-->>PG: KPIs, cancellation rate, per-doctor / per-location bars (blocked excluded)
    PG-->>S: KPI cards, range control, bars or empty state
  end

  S->>EX: Export CSV (from, to)
  EX->>Q: getViewer()
  alt signed out / no clinic
    EX-->>S: 401 / 403
  else invalid, reversed or > 366-day range
    EX-->>S: 400
  else ok
    EX->>Q: getDashboardRange(viewer, from, to)
    Q->>DB: scoped bookings
    EX->>EX: rows in Cairo time, RFC 4180 quoting, formula guard (= + - @), UTF-8 BOM
    EX-->>S: 200 text/csv, attachment "klinic-bookings-<from>-to-<to>.csv"
  end
```

---

## 4. Architecture / component diagram

```mermaid
flowchart LR
  subgraph Clients["Clients"]
    PB["Patient browser<br/>slug.klinic.website"]
    SB["Staff browser<br/>klinic.website/dashboard"]
  end

  subgraph Vercel["Vercel (fra1)"]
    MW["Edge middleware<br/>src/middleware.ts<br/>host → tenant slug, session refresh"]
    subgraph Next["Next.js 15.5 App Router"]
      direction TB
      PAGES["Pages (RSC)<br/>/ · /signup · /login · /onboarding<br/>/s/[slug] · /booking/[token] · /bookings<br/>/dashboard · /dashboard/analytics · /dashboard/settings · /privacy"]
      ACT["Server actions<br/>signup · onboarding · walk-in · block · settings · team"]
      API["Route handlers src/app/api<br/>availability · bookings · reschedule · cancel · calendar.ics<br/>ai/chat · cron/reminders · dashboard/bookings/export"]
      FEAT["Feature modules src/features<br/>availability engine · booking core · dashboard · analytics · ai · settings"]
      LIB["src/lib<br/>supabase (server / admin) · email · env"]
    end
  end

  subgraph Supabase["Supabase"]
    AUTH["Auth<br/>passwordless email link"]
    PG[("Postgres<br/>RLS on every table<br/>unique + exclusion constraints")]
  end

  RS["Resend<br/>email"]
  GQ["Groq<br/>LLM API"]
  GHA["GitHub Actions<br/>CI · hourly Reminder job"]

  PB -->|HTTPS| MW
  SB -->|HTTPS| MW
  MW -->|"rewrite slug.* → /s/slug"| PAGES
  MW --> API
  PAGES --> FEAT
  ACT --> FEAT
  API --> FEAT
  FEAT --> LIB
  LIB -->|"anon key + user session (RLS)"| PG
  LIB -->|"service role (server only)"| PG
  LIB --> AUTH
  LIB -->|"RESEND_API_KEY"| RS
  FEAT -->|"GROQ_API_KEY (server only)"| GQ
  GHA -->|"Bearer CRON_SECRET"| API
```

| Layer | Responsibility | Rule |
|---|---|---|
| Middleware | Host parsing, tenant rewrite, Supabase session refresh | The only place that parses the host (FR-PUB-4) |
| Pages and actions | Rendering, staff mutations | Staff reads go through the user session, so RLS applies |
| Route handlers | Public and cron APIs, export | Validate with zod, rate-limit public writes, derive the tenant server-side |
| Feature modules | Business logic | Availability and analytics are pure and take an injected clock |
| Service role | Public booking, reminders, invitations | Server only. Always filters tenant or doctor explicitly (NFR-SEC-3) |

---

## 5. Booking state diagram

A `bookings` row has one of three statuses (`booking_status` enum). Blocks are created by staff and stay blocks. They are not part of the patient lifecycle. Staff cancel and unblock from the dashboard are specified (FR-DSH-6) but not built yet, so they are not drawn.

```mermaid
stateDiagram-v2
  direction LR

  [*] --> Confirmed: Online booking or walk-in
  [*] --> Blocked: Staff blocks time (dashboard)

  state "confirmed" as Confirmed
  state "cancelled" as Cancelled
  state "blocked" as Blocked

  Confirmed --> Confirmed: Reschedule [new slot free]
  Confirmed --> Cancelled: Patient cancels via manage link
  Cancelled --> Cancelled: Cancel again (idempotent)

  Cancelled --> [*]
  Confirmed --> [*]: Appointment time passes

  note right of Confirmed
    Holds the slot: unique (doctor_id, start_at) and
    no-overlap exclusion apply to every status except cancelled.
    Gets confirmation now and one reminder 23–25h before start.
  end note
  note right of Cancelled
    Frees the slot. Read-only on the manage page.
    Never reminded. Counted in the analytics cancellation rate.
  end note
  note right of Blocked
    Not bookable and not a patient booking.
    Excluded from analytics and CSV export.
    Cannot be rescheduled from a manage link.
  end note
```

**Transition rules**

| From → To | Trigger | Guard | Effect |
|---|---|---|---|
| — → confirmed | `POST /api/bookings`, walk-in action | Start matches a server-generated slot. Constraints hold. | Reminder rows created, confirmation email sent |
| — → blocked | Block action | Staff role; a doctor may block only their own time. Constraints hold. | Slot hidden from availability |
| confirmed → confirmed | `POST …/reschedule` | New slot free. Constraints hold. | `start_at`/`end_at` updated; unsent 24h reminder moved |
| confirmed → cancelled | `POST …/cancel` (manage link) | — | Slot freed; reminder skipped by the job |
| cancelled → any | — | Not allowed | Reschedule returns 409 |
