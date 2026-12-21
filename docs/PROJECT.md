# PROJECT.md — Klinic

> Read `AGENTS.md` and `docs/GIT_WORKFLOW.md` first. The product name is Klinic; the public site is `klinic.website`.

## 0. Locked decisions

| Decision | Choice |
|---|---|
| Tenant | Solo doctor **or** clinic (clinic can have many doctors) |
| Staff roles | Receptionist + manager |
| Patient account | Optional (guest booking works) |
| Languages | English only (Phase 1); Arabic + RTL in Phase 2 |
| UI system | Once UI (`@once-ui-system/core`) — no Tailwind, no shadcn |
| Doctor page | Subdomain; bio, photo, **multiple locations**, hours, contact; **no prices, no reviews** |
| Service | One visit type per doctor, own duration, 5-min buffer |
| Slots | 1 patient per slot, up to 1 month ahead, same-day, no minimum notice |
| Confirmation | Auto-confirm, no online payment |
| Patient fields | Name, phone, age |
| Manage | Free, unlimited reschedule/cancel by link |
| Reminders | Email 24h before with confirm/cancel link |
| AI | One feature: symptom → suggested doctor/service |
| Waitlist | None in Phase 1 |

## 1. One-liner

A multi-tenant booking platform where every doctor gets a public page on their own subdomain, and patients book appointments directly on it. Clinics manage everything from a dashboard.

## 2. Problem

Private clinics in Egypt still take bookings by phone and WhatsApp. Receptionists double-book, patients forget, and a solo doctor has no simple way to put a booking page on their own website. Existing clinic software is heavy, expensive, and built for full clinic management — not a clean booking page.

## 3. Users

| Role | Needs |
|---|---|
| Patient | Open a doctor's page, see free times, book in under a minute, reschedule/cancel without calling |
| Doctor | Get a page instantly, set hours, see the day's bookings |
| Receptionist | Add walk-ins, manage bookings for the clinic |
| Manager | Manage doctors, locations, hours, and staff in one clinic |
| Platform admin | Create or suspend tenant accounts |

## 4. Scope

### Phase 1 — the 3-day demo

- Marketing landing page
- Doctor self-signup + onboarding wizard
- Public doctor page on a subdomain
- **Multiple locations per doctor**
- Working hours → generated slots
- Booking with double-booking prevention
- **Optional patient account** (guest booking still works)
- Patient reschedule/cancel by secure link
- Clinic dashboard (day calendar, walk-ins, cancel, block)
- Email reminder 24h before with confirm/cancel link
- One AI feature: symptom → suggested doctor/service
- English UI (Arabic + RTL in Phase 2)
- Deployed, CI green

### Phase 2 — final lab (deadline 22 December 2026)

The final delivery includes the public privacy notice and data inventory, AI clinic chat, booking analytics and CSV export, live email integration and expanded tests. Feature PRs require review before merging. See [PDPL](PDPL.md). Phase 2 prioritizes AI clinic chat, analytics and CSV, email delivery, documentation and privacy notice. Payments, reviews, waitlists and messaging integrations remain outside this delivery.

### Out of scope (both phases)

- Medical records / EMR
- Prescriptions
- Insurance claims
- Lab or radiology integrations
- Telemedicine
- Inventory

## 5. Roles and permissions

| Role | Can |
|---|---|
| Patient (guest) | View a doctor page, book, reschedule/cancel with a link |
| Patient (account, optional) | Same + see their bookings across doctors |
| Doctor | Edit own profile, locations, services, hours; see own calendar |
| Receptionist | See clinic calendar, add walk-ins, cancel/block slots |
| Manager | All receptionist rights + add/remove doctors, locations, staff, settings |
| Super-admin | Create/suspend tenants, view platform health |

## 6. Features

1. **Landing page** — hero, how it works, features, "Create your page" CTA.
2. **Signup** — email, doctor/clinic name, subdomain; the owner is signed in and sent to onboarding.
3. **Onboarding wizard** — profile, photo, locations, hours → publish.
4. **Public page** — bio, photo, locations + maps, working hours, contact.
5. **Availability** — slots from hours + service duration + 5-min buffer.
6. **Booking** — one patient per slot, up to 1 month ahead, same-day allowed.
7. **Manage** — free reschedule/cancel by tokenized link; optional patient account.
8. **Dashboard** — day calendar, walk-ins, cancel, block.
9. **Reminders** — email 24h before, confirm/cancel link.
10. **AI** — patient describes symptoms → suggested doctor/service.

## 7. Architecture

```
Visitor ──► landing (root domain)
Doctor  ──► signup + onboarding ──► tenant page (slug.domain)
Patient ──► slug.domain ──► booking ──► confirmation
Clinic  ──► app.domain/dashboard ──► calendar
```

- Next.js middleware reads the host. Root domain → landing/dashboard. `<slug>.domain` → public doctor page.
- Supabase Postgres with **RLS on every table**, filtered by `tenant_id`.
- Booking writes are atomic: a unique constraint on `(doctor_id, start_at)` prevents double-booking.
- Reminders via a scheduled job (Supabase cron / Vercel cron) sending email.

## 8. Data model

| Table | Key fields |
|---|---|
| `tenants` | id, name, slug, type (doctor/clinic), status, created_at |
| `users` | id, tenant_id, email, role (owner/manager/receptionist), created_at |
| `doctors` | id, tenant_id, name, specialty, bio, photo_url, phone |
| `locations` | id, tenant_id, doctor_id, name, address, map_url, phone, is_default |
| `services` | id, tenant_id, doctor_id, name, duration_min, is_default |
| `working_hours` | id, doctor_id, location_id, weekday, start_time, end_time |
| `time_off` | id, doctor_id, date, reason |
| `patients` | id, auth_user_id (nullable), name, phone, email, created_at |
| `bookings` | id, doctor_id, location_id, service_id, patient_id (nullable), patient_name, phone, age, start_at, end_time, status, manage_token |
| `reminders` | id, booking_id, channel, scheduled_at, sent_at |

Rules:
- Every tenant-owned table carries `tenant_id` and an RLS policy.
- A booking belongs to exactly one location.
- A doctor must have at least one location to publish.

## 9. Team (4 members)

| Owner | Area |
|---|---|
| **Mena Emad (Leader)** | Landing page, scaffold, CI/CD, deployment, Supabase schema + RLS, subdomain routing, availability engine, atomic booking, API contracts, AI service suggestion, confirmation email + reminders, E2E tests, reviews |
| **Joliano Raafta** | Signup, onboarding wizard, optional patient account |
| **Abanob Reda** | Public doctor page, availability calendar, booking form, manage/reschedule/cancel |
| **Andrew Nagy** | Dashboard (day calendar, walk-ins, block), settings (profile, service, locations, hours, staff/doctors) |

## 10. Milestones

| Milestone | Date | Exit criteria |
|---|---|---|
| M0 | 25 Nov | Repo, docs, board, issue templates, CI skeleton |
| M1 | 26 Nov | Doctor can sign up, create a page with locations, see hours |
| M2 | 27 Nov | Patient can book, reschedule, cancel; dashboard works |
| M3 | 28 Nov | Reminder + AI + deployed; demo rehearsed |

## 11. Success criteria

- A doctor signs up and gets a live page in under 5 minutes.
- A doctor can add more than one location.
- A patient books from that page on a phone in under 1 minute.
- Two patients cannot take the same slot.
- The demo runs from the deployed URL without a terminal.
- Every member has commits, issues, and PRs.

## 12. Links

- Repository: https://github.com/menaemad6/clinic-book
- GitHub Project board: https://github.com/users/menaemad6/projects/1
- Deployed app: _pending — Vercel Hobby account is at its 200-project limit; free a slot, then `vercel --prod` (region `dxb1`)_
- Excalidraw (architecture + team): `docs/diagrams/clinic-book.excalidraw`
- Requirements (SRS): [`docs/SRS.md`](SRS.md) · UML diagrams: [`docs/UML.md`](UML.md) · Privacy/PDPL: [`docs/PDPL.md`](PDPL.md)
- Foundation plan (Once UI, issue #1): `plans/261125-1954-once-ui-foundation/plan.md`

Live app: https://klinic.website
