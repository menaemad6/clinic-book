# Software Requirements Specification — Klinic

| | |
|---|---|
| Product | Klinic: multi-tenant doctor booking (`klinic.website`) |
| Version | 2.0 (Phase 2 final delivery, 22 Dec 2026) |
| Owner | Andrew Nagy (issue #73) |
| Status | Living document. It must match `supabase/migrations/**`, `src/server/api/schemas.ts` and `docs/specs/**`. |
| Diagrams | [`docs/UML.md`](UML.md) |

---

## 1. Introduction

### 1.1 Purpose

This document lists the functional and non-functional requirements of Klinic across Phase 1 (the 3-day MVP) and Phase 2 (final delivery). It is the reference for the team, for reviewers and for grading. Each requirement has an ID that the traceability table in §7 maps to a spec, an issue or PR, and a test.

### 1.2 Scope

Klinic gives every doctor or clinic a public booking page on its own subdomain (`<slug>.klinic.website`). Patients see real free times and book in under a minute, then reschedule or cancel by a private link. Clinic staff run the day from a dashboard: day calendar, walk-ins, blocked time, settings, team, and analytics with CSV export. Email confirmations and 24-hour reminders cut no-shows. An AI chat assistant answers clinic questions on the public page.

Klinic is a **booking** system. It does not store medical records, diagnoses, prescriptions or any other health data (see §5.2 and [`docs/PDPL.md`](PDPL.md)).

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Tenant | A solo doctor or a clinic account. It owns doctors, locations, services, hours and bookings. Row: `tenants`. |
| Slug | The tenant's subdomain label, e.g. `dr-ahmed` in `dr-ahmed.klinic.website`. |
| Staff | A signed-in user linked to a tenant with role `owner`, `manager`, `receptionist` or `doctor` (`users.role`). |
| Slot | A bookable start time produced by the availability engine. |
| Buffer | A fixed 5 minutes after each appointment, inside working hours. |
| Booking | A `bookings` row with status `confirmed` or `cancelled`. |
| Block | A `bookings` row with status `blocked`: staff-reserved time that no patient can book. |
| Walk-in | A booking that staff enter from the dashboard. It looks the same as an online booking. |
| Manage token | A random 24-byte base64url secret (`bookings.manage_token`) that gives access to one booking without login. |
| Clinic day | A calendar day in the `Africa/Cairo` time zone. |
| RLS | Postgres Row Level Security, enforced by Supabase on every tenant table. |
| PHI | Protected health information. Klinic never stores it. |
| PDPL | Egypt's Personal Data Protection Law (Law 151 of 2020). |

### 1.4 References

- [`docs/PROJECT.md`](PROJECT.md): locked decisions, scope, roles, data model
- [`AGENTS.md`](../AGENTS.md): domain rules, API shapes, security rules
- [`docs/GIT_WORKFLOW.md`](GIT_WORKFLOW.md): branches, PRs, CI, Definition of Done
- Specs: [01 Landing & onboarding](specs/01-landing-and-onboarding.md), [02 Public page & booking](specs/02-public-page-and-booking.md), [03 Dashboard & reminders](specs/03-dashboard-and-reminders.md), [04 AI clinic chat](specs/04-ai-service-suggestion.md)
- [`docs/PDPL.md`](PDPL.md): privacy, data map, processors, retention (issue #69)
- [`docs/UML.md`](UML.md): use case, ER, sequence, architecture and state diagrams
- Schema: `supabase/migrations/20261126000300_core_schema.sql`, `…0400_rls_policies.sql`, `20261129000100_booking_overlap.sql`

---

## 2. Overall description

### 2.1 Product perspective

Klinic is a standalone web application:

- **Next.js 15.5 App Router** (TypeScript strict, Once UI) hosted on **Vercel** (region `fra1`).
- **Supabase**: Postgres with RLS, Auth with passwordless email links, and a service-role client used only on the server.
- **Resend** for transactional email.
- **Groq** for the AI chat model, called only from the server.
- **GitHub Actions** for CI (lint, typecheck, unit, build, E2E) and for the hourly reminder job.

One middleware file (`src/middleware.ts`) maps `<slug>.<root domain>` to the tenant's public page (`/s/<slug>`). The root domain serves the landing page, auth, onboarding and the dashboard. See the architecture diagram in [`UML.md` §4](UML.md#4-architecture--component-diagram).

### 2.2 Major features

| Area | Phase |
|---|---|
| Marketing landing page | 1 |
| Signup and passwordless login | 1 |
| Onboarding wizard and publish | 1 |
| Public doctor/clinic page (locations, hours, contact) | 1 |
| Availability engine | 1 |
| Atomic booking with location | 1 |
| Manage booking by token (reschedule, cancel) | 1 |
| Optional patient account | 1 |
| Dashboard: day calendar, walk-ins, block slot | 1 |
| Settings: profile, service, locations, hours, staff/doctors | 1 |
| Confirmation email and 24h reminder | 1 code, 2 live delivery (#16) |
| AI clinic Q&A chatbot (Groq) | 2 (#72), replacing the Phase 1 suggestion panel |
| Analytics and CSV export | 2 (#70) |
| Add-to-calendar (.ics) | 2 (#71) |
| Privacy page and PDPL documentation | 2 (#69) |
| Full E2E path in CI | 2 (#19) |

### 2.3 User classes

| Class | Auth | Description and rights |
|---|---|---|
| Patient (guest) | None | Views an active tenant's public page, asks the AI chat, books, and manages a booking through its manage link. |
| Patient (account) | Email link | Same as guest, plus a "My bookings" list across clinics. Bookings link by matching email. |
| Doctor (staff role `doctor`) | Email link | Sees only their own day, bookings, analytics and export. Can block their own time. |
| Receptionist | Email link | Clinic-wide day view, walk-ins, cancel and block, analytics and export. |
| Manager | Email link | Receptionist rights plus settings (profile, service, locations, hours) and team (doctors, staff). |
| Owner | Email link | The tenant creator. Same rights as manager, and completes onboarding and publish. |
| Platform admin | Supabase console | Creates, activates or suspends tenants (`tenants.status`). There is no in-app admin UI in Phase 1 or 2. |

### 2.4 Operating environment

- Evergreen browsers (§5.8), mobile first from **360 px** wide.
- Server: Node.js 22 on Vercel serverless functions. Middleware runs at the edge.
- Database: Supabase Postgres 15+ with the `btree_gist` extension.

### 2.5 Design and implementation constraints

- Once UI components and Klinic tokens only (`DESIGN.md`, `src/app/globals.css`). No Tailwind, no shadcn.
- English only, `lang="en" dir="ltr"`. Arabic and RTL are deferred (see §6).
- Every tenant-owned table has a `tenant_id` column and an RLS policy. The service-role key stays on the server.
- API contracts in `AGENTS.md` §11 change only through issue #6.
- Conventional Commits, one issue per PR, squash merge, and merged branches are kept for grading.

### 2.6 Assumptions and dependencies

- Each tenant operates in `Africa/Cairo`. Phone numbers are Egyptian mobiles.
- Supabase, Vercel, Resend and Groq are available within their free or hobby tiers.
- Patients have an email address if they want confirmations and reminders. Email is optional for booking.
- The AI provider can fail. The product must work without it (FR-AI-6).

---

## 3. Functional requirements

Priority: **M** = must (Phase 1 demo or Phase 2 P0), **S** = should (P1).

### 3.1 Landing (FR-LND)

| ID | Requirement | Pri |
|---|---|---|
| FR-LND-1 | `/` shows header, hero, how it works (3 steps), features, FAQ and footer, with one primary CTA "Create your page". | M |
| FR-LND-2 | The page has no pricing section, fake testimonials or fake numbers. | M |
| FR-LND-3 | The footer links to the privacy page (`/privacy`). | S |

### 3.2 Signup and login (FR-AUTH)

| ID | Requirement | Pri |
|---|---|---|
| FR-AUTH-1 | `/signup` collects full name, email, account type (`doctor`/`clinic`), practice name, slug and terms acceptance, with the validation rules in Spec 01. | M |
| FR-AUTH-2 | The slug is 3–30 chars of `a-z 0-9 -`, cannot start or end with `-`, is unique (`tenants.slug`), and is not reserved (`www`, `app`, `admin`, `api`, `dashboard`, `login`, `signup`, `mail`, `support`, `blog`). It is checked live. | M |
| FR-AUTH-3 | Signup creates the auth user, the tenant (`status = 'pending'`) and the owner `users` row, signs the owner in, and redirects to `/onboarding`. | M |
| FR-AUTH-4 | Login is passwordless: the user enters an email and receives a one-time sign-in link (Supabase OTP). | M |
| FR-AUTH-5 | A duplicate email is rejected and the user is offered login. A duplicate slug returns a clear conflict message. | M |
| FR-AUTH-6 | Signup and sign-in are rate-limited per client IP (§5.1). | M |

### 3.3 Onboarding and publish (FR-ONB)

| ID | Requirement | Pri |
|---|---|---|
| FR-ONB-1 | The wizard steps are Profile → Locations → Service → Working hours → Publish. Progress is saved so a refresh keeps the data. | M |
| FR-ONB-2 | A doctor can add one or more locations (name, address, map link, phone) and mark exactly one as default. | M |
| FR-ONB-3 | One service (visit type) per doctor with a duration of 5–240 minutes. The 5-minute buffer is applied automatically. | M |
| FR-ONB-4 | The weekly schedule is set per weekday (start/end or closed) in `Africa/Cairo`. | M |
| FR-ONB-5 | Publish needs a name, specialty, one service, **at least one location** and at least one working day. It then sets `tenants.status = 'active'`. | M |

### 3.4 Public doctor page (FR-PUB)

| ID | Requirement | Pri |
|---|---|---|
| FR-PUB-1 | `<slug>.<root domain>` (or `/s/<slug>`) shows doctor name, photo, specialty, bio, all locations (default first) with address and map link, contact phone, and read-only weekly hours. | M |
| FR-PUB-2 | Only `active` tenants are shown. An unknown, pending or suspended slug returns the 404 page. | M |
| FR-PUB-3 | The page has no prices, reviews or medical content. | M |
| FR-PUB-4 | Host parsing lives only in `src/middleware.ts` and `src/lib/tenant-host.ts`. | M |

### 3.5 Availability engine (FR-AVL)

| ID | Requirement | Pri |
|---|---|---|
| FR-AVL-1 | `GET /api/availability?doctorId&date` returns `{ slots: [{ startAt, endAt, locationId }] }`. | M |
| FR-AVL-2 | Slots are a **pure function** of working hours, service duration, the 5-minute buffer, time off, existing non-cancelled bookings and blocks, and an injected "now". The engine never reads the clock. | M |
| FR-AVL-3 | A slot exists only if appointment + buffer fits inside working hours. Past slots are hidden. Same-day booking is allowed with no minimum notice. | M |
| FR-AVL-4 | Dates are limited to today through 30 days ahead (Cairo). Other dates return 400. | M |
| FR-AVL-5 | A day off (`time_off`) has no slots. An existing booking or block removes overlapping slots. | M |

### 3.6 Booking (FR-BKG)

| ID | Requirement | Pri |
|---|---|---|
| FR-BKG-1 | `POST /api/bookings` with `{ doctorId, serviceId, locationId, startAt, patient: { name, phone, age, email? } }` returns `201 { booking, manageToken }`. | M |
| FR-BKG-2 | Patient name is 2–80 chars and age is 0–120. Phone must be an Egyptian mobile (010/011/012/015) and is normalized to E.164 (`+20…`). Email is optional. | M |
| FR-BKG-3 | The server derives tenant, end time and slot validity from the database. It never trusts the client's tenant, price or slot list. The start must match a slot generated server-side. | M |
| FR-BKG-4 | The write is atomic. The partial unique index `(doctor_id, start_at) where status <> 'cancelled'` and the exclusion constraint `bookings_no_overlap` (gist on `tstzrange(start_at,end_at)`) reject double and overlapping bookings. A conflict (`23505`/`23P01`) returns **409** "This time was just taken". | M |
| FR-BKG-5 | A booking stores exactly one `location_id`, which belongs to the booked doctor. | M |
| FR-BKG-6 | Bookings are auto-confirmed (`status = 'confirmed'`). There is no payment. A random `manage_token` is created. | M |
| FR-BKG-7 | After insert, the server creates the reminder rows (`confirmation`, `email`) and sends the confirmation email (FR-REM-1). | M |
| FR-BKG-8 | The confirmation screen shows date, time, doctor, the booked location's address and the manage link. | M |
| FR-BKG-9 | A patient can download an **Add to calendar** `.ics` file (`GET /api/bookings/[token]/calendar.ics`) for a confirmed booking (RFC 5545, UTC times, location address, manage link, no PHI). | S |

### 3.7 Manage booking (FR-MNG)

| ID | Requirement | Pri |
|---|---|---|
| FR-MNG-1 | `/booking/<token>` shows the booking without login. An unknown token shows a friendly "not found" page and leaks no data. | M |
| FR-MNG-2 | `POST /api/bookings/[token]/reschedule { startAt }` moves the booking to another free slot in one row update, protected by the same constraints. It reschedules the unsent 24h reminder. | M |
| FR-MNG-3 | `POST /api/bookings/[token]/cancel` sets `status = 'cancelled'`, which frees the slot. Repeating it is idempotent. | M |
| FR-MNG-4 | Rescheduling and cancelling are free and unlimited. A cancelled booking is read-only. | M |

### 3.8 Optional patient account (FR-PAT)

| ID | Requirement | Pri |
|---|---|---|
| FR-PAT-1 | Booking never requires an account. | M |
| FR-PAT-2 | A patient can sign in by email link and see their bookings across clinics at `/bookings`. Guest manage links keep working. | S |

### 3.9 Dashboard (FR-DSH)

| ID | Requirement | Pri |
|---|---|---|
| FR-DSH-1 | `/dashboard` requires auth. A signed-out user is sent to `/login`, and a user without a tenant sees "No clinic yet". | M |
| FR-DSH-2 | The day calendar has one column per doctor, a date switcher (previous/next/today) and a location filter. The booking list shows time, patient name, phone, age, service, location and status. | M |
| FR-DSH-3 | Role scoping: a `doctor` sees only their own doctor, locations and bookings. Receptionist, manager and owner see the whole clinic. This is enforced by RLS **and** by an explicit query filter. | M |
| FR-DSH-4 | Receptionist, manager and owner can add a **walk-in** (patient name, phone, age, location, time). It shows exactly like an online booking. | M |
| FR-DSH-5 | Staff can **block** a time range (`status = 'blocked'`), which makes it unbookable. A doctor can block only their own time. | M |
| FR-DSH-6 | Staff can cancel a booking, or remove a block, from the dashboard, which frees the slot. **Gap:** this is in Spec 03 but not built yet. Today patients cancel by manage link, and blocks are removed in Supabase. | S |

### 3.10 Settings and team (FR-SET)

| ID | Requirement | Pri |
|---|---|---|
| FR-SET-1 | Owner or manager can edit profile, service (name, duration), locations (add, edit, set default) and working hours, using the same rules as onboarding. | M |
| FR-SET-2 | A location with future bookings cannot be deleted. | M |
| FR-SET-3 | Owner or manager can add and remove doctors (clinic tenants) and invite or remove staff (receptionist, manager) by email invitation. | S |

### 3.11 Confirmation and reminders (FR-REM)

| ID | Requirement | Pri |
|---|---|---|
| FR-REM-1 | A confirmation email (doctor, date, time, booked location address, manage link) is sent once per booking right after creation, when the patient gave an email. | M |
| FR-REM-2 | `GET /api/cron/reminders` runs **hourly** (GitHub Actions `Reminder job`, `Authorization: Bearer $CRON_SECRET`). It sends one reminder to `confirmed` bookings starting in **23–25 hours**, with confirm and cancel links built from the manage token. | M |
| FR-REM-3 | Idempotency: one `reminders` row per `(booking_id, channel)` (unique). `sent_at` is set after sending, and running the job twice sends nothing new. | M |
| FR-REM-4 | Cancelled bookings and bookings without an email are skipped and marked handled. Each send is retried **once** on provider failure, then logged and left unsent. | M |
| FR-REM-5 | The cron route returns 401 without the secret, and 503 in production when `CRON_SECRET` is unset. | M |

### 3.12 AI clinic Q&A chatbot (FR-AI)

| ID | Requirement | Pri |
|---|---|---|
| FR-AI-1 | A floating **Ask Klinic** chat widget on the public page answers questions about the clinic's doctors, specialties, services, locations, hours, payment and booking steps. | M |
| FR-AI-2 | `POST /api/ai/chat` with `{ tenantId, messages[1..10] }` (user text ≤ 1000 chars) returns `{ reply, suggestedDoctorId, emergency }`. The body is zod-validated and rate-limited (15 per window per client). | M |
| FR-AI-3 | Answers are grounded only in the active tenant's data loaded on the server. Groq (`GROQ_API_KEY`, `GROQ_MODEL`) is called server-side with a 10 s timeout and must return strict JSON. | M |
| FR-AI-4 | Safety: emergency phrases (chest pain, breathing trouble, severe bleeding, stroke signs, unconsciousness, seizure, suicide, overdose) are detected **before** the model call. They return `emergency: true` with a red "go to the ER" message and no booking CTA. The assistant never diagnoses or mentions medicine or dosage. | M |
| FR-AI-5 | A suggested doctor ID must be one of the tenant's doctors. Otherwise it is dropped, so prompt injection cannot invent IDs. | M |
| FR-AI-6 | A missing key, provider error, timeout or invalid output falls back to deterministic answers from clinic data. The widget never shows a raw error. | M |
| FR-AI-7 | The widget always shows "This is a booking assistant, not a diagnosis" and a Privacy link. It is keyboard accessible and works at 360 px. | M |

### 3.13 Analytics and CSV export (FR-ANL)

| ID | Requirement | Pri |
|---|---|---|
| FR-ANL-1 | `/dashboard/analytics` requires auth and is scoped like FR-DSH-3. | S |
| FR-ANL-2 | KPI cards show bookings today, this week (Mon–Sun), this month and upcoming confirmed, all on Cairo days. A "booking" here excludes `blocked`. | S |
| FR-ANL-3 | For the selected range (This month, Last 30 days, or a custom from–to, capped at 366 days) the page shows bookings in range, the cancellation rate `cancelled / (confirmed + cancelled)`, and CSS bars per doctor and per location. | S |
| FR-ANL-4 | `GET /api/dashboard/bookings/export?from&to` returns a CSV (Date, Time, Patient name, Phone, Age, Doctor, Service, Location, Status) as an attachment `klinic-bookings-<from>-to-<to>.csv`. It is authenticated (401/403), validated (400) and tenant-scoped. | S |
| FR-ANL-5 | The CSV is RFC 4180 quoted. Cells starting with `= + - @`, tab or CR are prefixed with `'` (formula-injection guard). | S |
| FR-ANL-6 | The page has an empty state when the range has no bookings and keyboard-accessible controls, and works at 360 px. | S |

### 3.14 Privacy (FR-PRV)

| ID | Requirement | Pri |
|---|---|---|
| FR-PRV-1 | A public `/privacy` page states what data is collected, why, the processors (Supabase, Vercel, Resend, Groq), retention, patient rights and contact. It is linked from the footer, auth pages and the AI widget. | S |
| FR-PRV-2 | `docs/PDPL.md` holds the data map, lawful basis, processors and cross-border transfer, retention, rights and breach contact. | S |

---

## 4. External interface requirements

### 4.1 User interfaces

Once UI with Klinic tokens (`DESIGN.md`): porcelain canvas, pine action colour and a strict status language (confirmed, cancelled, blocked). Every screen works at 360 px and is keyboard operable with visible focus.

### 4.2 Software interfaces (HTTP)

| Method and path | Auth | Purpose |
|---|---|---|
| `GET /api/availability?doctorId&date` | Public | Free slots (FR-AVL) |
| `POST /api/bookings` | Public, rate-limited | Create booking (FR-BKG) |
| `POST /api/bookings/[token]/reschedule` | Manage token | Reschedule (FR-MNG-2) |
| `POST /api/bookings/[token]/cancel` | Manage token | Cancel (FR-MNG-3) |
| `GET /api/bookings/[token]/calendar.ics` | Manage token | Add to calendar (FR-BKG-9) |
| `POST /api/ai/chat` | Public, rate-limited | Clinic Q&A (FR-AI) |
| `GET /api/cron/reminders` | `Bearer CRON_SECRET` | Reminder job (FR-REM-2) |
| `GET /api/dashboard/bookings/export?from&to` | Staff session | CSV export (FR-ANL-4) |

Errors are JSON `{ error, fieldErrors? }` with 400, 401, 403, 404, 409, 429 or 500.

### 4.3 External services

| Service | Use | Data sent |
|---|---|---|
| Supabase | Database, Auth | All application data |
| Vercel | Hosting, edge middleware | Request metadata |
| Resend | Email | Patient email, name, booking time, doctor, location address, manage link |
| Groq | AI chat | Patient's question text and public clinic data. No booking record. |
| GitHub Actions | CI and hourly cron trigger | None (calls the cron URL) |

---

## 5. Non-functional requirements

### 5.1 Security (NFR-SEC)

| ID | Requirement |
|---|---|
| NFR-SEC-1 | RLS is enabled on **every** table. Staff read and write only rows where `tenant_id = current_tenant_id()`. Doctor-role users read and update only their own bookings (`bookings_staff_read`, `bookings_staff_update`). The public reads only `active` tenants' public tables. |
| NFR-SEC-2 | `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `GROQ_API_KEY` and `CRON_SECRET` are server-only. Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` reach the browser. |
| NFR-SEC-3 | Server code that uses the service role always filters by tenant or doctor explicitly and derives the tenant from the database, never from the client. |
| NFR-SEC-4 | Rate limits per client IP: sign-in 5/min, signup 5/min, slug checks 30/min, booking 20/min, AI 15/min. |
| NFR-SEC-5 | Manage tokens are 24 random bytes (base64url), never the booking id. Unknown tokens return 404 with no data. |
| NFR-SEC-6 | All request bodies and queries are validated with zod or strict patterns. Exports guard against CSV formula injection. |
| NFR-SEC-7 | No secrets are committed. `.env.example` documents the variable names only. |

### 5.2 Privacy and PDPL (NFR-PRIV)

| ID | Requirement |
|---|---|
| NFR-PRIV-1 | **No PHI.** A booking stores only name, phone, age, optional email, service, doctor, location, time and status. There are no free-text notes. |
| NFR-PRIV-2 | Data minimisation: analytics and exports use booking metadata only. AI requests send only the question text and public clinic data. |
| NFR-PRIV-3 | Processors and cross-border transfers (Supabase, Vercel, Resend, Groq), retention and data-subject rights are documented in [`docs/PDPL.md`](PDPL.md) and on `/privacy`. |

### 5.3 Performance (NFR-PERF)

| ID | Requirement |
|---|---|
| NFR-PERF-1 | Availability and booking APIs respond in < 1 s p95 for a tenant with ≤ 10 doctors (indexed by `(tenant_id, start_at)` and `doctor_id`). |
| NFR-PERF-2 | The public page is usable on a mid-range phone over 4G in < 3 s (server-rendered, images optimised). |
| NFR-PERF-3 | The AI chat answers or falls back within 10 s (provider timeout). |
| NFR-PERF-4 | Analytics reads bookings in pages of 1,000 rows and caps ranges at 366 days. |

### 5.4 Availability and reliability (NFR-AVAIL)

| ID | Requirement |
|---|---|
| NFR-AVAIL-1 | Booking keeps working if email or AI providers fail. Those failures are logged and never block the booking. |
| NFR-AVAIL-2 | The reminder job is safe to re-run (idempotent) and tolerates a missed hour thanks to its ±1 h scheduling window. |
| NFR-AVAIL-3 | The platform's availability is that of Vercel and Supabase. There is no extra SLA in this phase. |

### 5.5 Usability and accessibility (NFR-USE)

| ID | Requirement |
|---|---|
| NFR-USE-1 | Mobile first: every screen works at **360 px** with no horizontal scroll. |
| NFR-USE-2 | Keyboard operable, visible focus, labelled controls, `aria-current` on navigation, reduced-motion support. |
| NFR-USE-3 | A patient can book in under 1 minute. A doctor can go from signup to a live page in under 5 minutes. |
| NFR-USE-4 | English only (`lang="en" dir="ltr"`). |

### 5.6 Time zone (NFR-TZ)

| ID | Requirement |
|---|---|
| NFR-TZ-1 | All clinic days, hours, slots, reminders, analytics and exports use `Africa/Cairo` (DST-aware). Instants are stored as `timestamptz` in UTC. |

### 5.7 Maintainability and quality (NFR-MNT)

| ID | Requirement |
|---|---|
| NFR-MNT-1 | CI (`.github/workflows/ci.yml`) runs on every PR: `npm ci`, lint, typecheck, Vitest unit tests, build, and Playwright E2E for the full demo path. A PR cannot merge while CI is red. |
| NFR-MNT-2 | Every behaviour change ships with tests. Pure logic (availability, phone, analytics, CSV, AI parsing) is unit-tested with fixed clocks. |
| NFR-MNT-3 | TypeScript strict, ESLint and Prettier. Code is organised by feature (`src/features/**`), with route handlers in `src/app/api/**`. |
| NFR-MNT-4 | Small PRs (< 400 lines where possible), Conventional Commits, one issue per PR, reviewed by another member. |

### 5.8 Browser support (NFR-BRW)

| ID | Requirement |
|---|---|
| NFR-BRW-1 | The last two versions of Chrome, Edge, Firefox and Safari (desktop), plus Safari iOS 16+ and Chrome Android. No Internet Explorer. |

---

## 6. Constraints, assumptions and out of scope

**Constraints:** delivery by 22 Dec 2026; a team of 4; free or hobby tiers (Vercel, Supabase, Resend, Groq); Once UI only; English only.

**Assumptions:** see §2.6.

**Out of scope (both phases):**
- Medical records and EMR, diagnoses, prescriptions, lab and radiology results, and any PHI
- Insurance claims, telemedicine, inventory
- Online payments and deposits, prices on public pages
- Reviews, waitlist
- WhatsApp and SMS reminders
- Arabic UI and RTL, tenant theme presets and templates, custom domains
- Advanced BI and chart libraries, in-app platform-admin console

---

## 7. Verification and traceability

Unit tests live in `tests/unit/**` (Vitest) and E2E tests in `tests/e2e/**` (Playwright). An issue or PR marked "open" was still in review on 20 Dec 2026.

| Requirement | Spec | Issue / PR | Verified by |
|---|---|---|---|
| FR-LND-1..3 | 01 | #7, #59, #69 | `tests/unit/landing/*`, `tests/e2e/smoke.spec.ts` |
| FR-AUTH-1..6 | 01 | #8, #58 | `tests/unit/auth/slug.test.ts`, `signup-actions.test.ts`, `post-login.test.ts` |
| FR-ONB-1..5 | 01 | #9, #37 | `tests/unit/tenant/onboarding-actions.test.ts`, `publish-readiness.test.ts` |
| FR-PUB-1..4 | 01, 02 | #3, #20, #38, #46 | `tests/unit/page/public-page-model.test.ts`, `tenant-host.test.ts`, E2E full demo path (#74) |
| FR-AVL-1..5 | 02 | #4, #43 | `tests/unit/availability/engine.test.ts`, `tests/unit/api/routes.test.ts` |
| FR-BKG-1..8 | 02 | #5, #12, #39, #44 | `tests/unit/api/schemas.test.ts`, `booking/phone.test.ts`, `booking/booking-form.test.tsx`, `tests/e2e/booking-api.spec.ts` (concurrent booking → one 201, one 409) |
| FR-BKG-9 | 02 | #71 (open) | Unit tests for the .ics generator and route (#71) |
| FR-MNG-1..4 | 02 | #13, #40 | `tests/unit/booking/manage-booking.test.tsx`, `api/routes.test.ts`, E2E full demo path |
| FR-PAT-1..2 | 02 | #18, #36 | `tests/unit/auth/patient-bookings.test.ts`, `account-links.test.ts` |
| FR-DSH-1..5 | 03 | #14, #15, #31, #32 | `tests/unit/dashboard/view.test.ts`, `day.test.ts`, `schedule.test.ts`, `actions.test.ts` |
| FR-DSH-6 | 03 | Not yet built (needs a follow-up issue) | — |
| FR-SET-1..3 | 01, 03 | #10, #11, #33, #34 | `tests/unit/settings/schemas.test.ts`, `team.test.ts` |
| FR-REM-1..5 | 03 | #16, #45 | `tests/unit/email/reminders.test.ts` (window, idempotency, location address) |
| FR-AI-1..7 | 04 | #17 (Phase 1 panel), #72, PR #75 (open) | `tests/unit/ai/chat.test.ts`, `chat-route.test.ts`, `chat-widget.test.tsx`, `tests/e2e/ai-chat.spec.ts` |
| FR-ANL-1..6 | 03 | #70, PR #76 (open) | `tests/unit/analytics/range.test.ts`, `aggregate.test.ts`, `csv.test.ts`, `export-route.test.ts` |
| FR-PRV-1..2 | PDPL | #69 (open) | Manual review, 360 px check |
| NFR-SEC-1 | — | #2, #29 | RLS policies in `…0400_rls_policies.sql`. Dashboard scoping in `dashboard/view.test.ts`, export scoping in `analytics/export-route.test.ts`. |
| NFR-SEC-4 | — | #5, #8 | `tests/unit/api/routes.test.ts` |
| NFR-SEC-6 | — | #6, #70 | `api/schemas.test.ts`, `analytics/csv.test.ts` |
| NFR-PRIV-1..3 | PDPL | #69 | Schema review (no PHI columns), `docs/PDPL.md` |
| NFR-TZ-1 | 02, 03 | #4, #14 | `availability/engine.test.ts`, `dashboard/day.test.ts`, `analytics/range.test.ts` |
| NFR-USE-1..2 | all | #19, #74 | Playwright 360 px checks (#74, #75), manual 360 px review per PR |
| NFR-MNT-1..4 | — | #19, #52, #74 | `.github/workflows/ci.yml`, branch protection on `main` |

---

## 8. Change history

| Date | Version | Change |
|---|---|---|
| 2026-11-25 | 1.0 | Phase 1 scope in `PROJECT.md` and specs 01–04 |
| 2026-12-20 | 2.0 | This SRS: Phase 1 + Phase 2 requirements, NFRs and traceability (#73) |
