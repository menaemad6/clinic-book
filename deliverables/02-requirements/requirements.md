# Software Requirements Specification (Functional & Non-Functional) — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Team:** Mena Emad (Leader), Joliano Raafta, Abanob Reda, Andrew Nagy  
**Deliverable:** Functional and non-functional requirements  
**Version:** 1.0 — 20 December 2026  
**References:** `docs/PROJECT.md`, `docs/specs/01–04`, `supabase/migrations/*`, `src/server/api/schemas.ts`

---

## 1. Introduction

### 1.1 Purpose

Klinic gives every doctor or clinic a public booking page on its own subdomain and gives clinic staff a dashboard to run daily appointments. Patients can view real free slots, book in under a minute, and reschedule or cancel through a secure tokenized link without calling the clinic. This document defines the functional and non-functional requirements for the delivered Phase 1 + Phase 2 final-lab system.

### 1.2 Scope

- **In scope:** landing page, doctor/clinic signup with subdomain validation, onboarding wizard and publish, public doctor page with multiple locations, availability engine, atomic booking, tokenized manage/reschedule/cancel, optional patient account, clinic dashboard (day calendar, walk-ins, block time, cancel), settings (profile, service, locations, hours, staff/doctors), confirmation email + 24-hour reminder job, floating AI clinic Q&A chatbot (Groq), simple analytics + CSV export, `.ics` calendar download, privacy page/PDPL documentation, English-only UI.
- **Out of scope (both phases):** medical records/EMR, prescriptions, insurance claims, lab/radiology integrations, telemedicine, inventory, payments/deposits, reviews/ratings, waitlist, WhatsApp/SMS, Arabic/RTL, custom domains, online payment.

### 1.3 Definitions

| Term | Definition |
|---|---|
| Tenant | A doctor practice or clinic (row in `tenants`) that owns doctors, locations, services, schedules, and bookings. |
| Slot | A bookable interval computed from working hours, service duration, fixed 5-minute buffer, time off, and existing bookings. |
| Manage token | Random opaque token in a booking's manage link that authorizes view/reschedule/cancel/calendar actions without login. |
| RLS | Postgres Row Level Security enforced per tenant/user role. |
| Cairo time | `Africa/Cairo` timezone used for wall-clock schedules and user-facing date boundaries. |

---

## 2. Actors and roles

| Actor | Capabilities |
|---|---|
| Patient (guest) | View public page, chat with AI assistant, book without account, manage booking via token link, download `.ics`, read privacy policy. |
| Patient (account, optional) | All guest capabilities plus magic-link sign-in and viewing bookings across doctors. |
| Doctor | Sign up/onboard/publish, edit own profile/services/locations/hours, see only own calendar/bookings, add walk-ins? (doctor sees calendar; block/cancel own slots), use settings. |
| Receptionist | See clinic calendar, add walk-ins, block slots, cancel bookings; cannot manage tenant settings/team. |
| Manager / Owner | All receptionist rights plus manage clinic setup, add/remove doctors and staff, view analytics, export CSV. |
| Scheduler (Cron) | Calls protected reminder endpoint hourly. |
| External providers | Supabase (Postgres/Auth), Resend (email), Groq (server-side LLM), Vercel (hosting), GitHub Actions (CI). |

---

## 3. Functional requirements

Priority: **P0** = required for demo/core flows; **P1** = important; **P2** = optional. Status reflects delivered code or Phase 2 final-delivery scope.

### 3.1 Authentication and accounts

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-AUTH-01 | Doctor/clinic can sign up with full name, email, account type (`doctor`/`clinic`), practice name, and subdomain slug; terms required. | P0 | Delivered | Valid input creates tenant + owner user; user is signed in and redirected to `/onboarding`. |
| FR-AUTH-02 | Subdomain slug is validated: 3–30 chars, lowercase letters/numbers/hyphens, cannot start/end with hyphen, unique, and not reserved (`www`, `app`, `admin`, `api`, `dashboard`, `login`, `signup`, `mail`, `support`, `blog`). | P0 | Delivered | Duplicate/reserved/invalid slug rejected with clear error; live preview shows `slug.klinic.website`. |
| FR-AUTH-03 | Login is passwordless via email magic link; sessions refresh in middleware. | P0 | Delivered | Email link confirmation signs user in and routes owners/managers/receptionists/doctors to dashboard; invalid link handled gracefully. |
| FR-AUTH-04 | Patient account is optional; patients sign in with email magic link and see bookings matched by account email/phone. | P1 | Delivered | `/bookings` lists bookings across doctors; guest booking remains fully usable without account. |
| FR-AUTH-05 | Authenticated users can sign out; navigation reflects session/role. | P1 | Delivered | Account menu exposes logout; protected routes redirect unauthenticated users. |

### 3.2 Onboarding and publishing

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-ONB-01 | Five-step onboarding wizard: profile (doctor name, specialty, bio, photo), locations, service, working hours, publish. | P0 | Delivered | Steps save progress; refresh restores saved values. |
| FR-ONB-02 | Doctor can add one or more locations (name, address, map link, phone); one location marked default. | P0 | Delivered | At least two locations can be added; default is shown first publicly. |
| FR-ONB-03 | Service step defines one visit type (name + duration minutes); 5-minute buffer applied automatically. | P0 | Delivered | Duration 5–240 minutes accepted; invalid values rejected. |
| FR-ONB-04 | Working hours: per weekday start/end or closed, interpreted in `Africa/Cairo`. | P0 | Delivered | Valid intervals saved; invalid (`end <= start`) rejected. |
| FR-ONB-05 | Publish requires profile, specialty, at least one service, at least one location, and at least one working day. | P0 | Delivered | Publish blocked with zero locations/missing required fields; success sets tenant `active` and page reachable at subdomain. |

### 3.3 Public doctor/clinic page

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-PAGE-01 | Public page on `<slug>.<root-domain>` shows tenant name, doctors (name, photo, specialty, bio), and contact details. | P0 | Delivered | Unknown slug returns 404; root domain serves landing/dashboard. |
| FR-PAGE-02 | Public page lists all locations with address and map link; default location first; phone contact for default location. | P0 | Delivered | Multiple locations visible; each booking records chosen location. |
| FR-PAGE-03 | Weekly working hours displayed read-only. | P1 | Delivered | Hours match configured schedule. |
| FR-PAGE-04 | Primary CTA opens booking flow. | P0 | Delivered | CTA scrolls/links to booking form. |
| FR-PAGE-05 | No prices, no reviews, no medical content; mobile-first; English only. | P0 | Delivered | 360px layout usable; no Phase 1/2-excluded content shown. |

### 3.4 Availability engine

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-AVAIL-01 | Slots are generated from working hours, service duration, fixed 5-minute buffer, time off, existing bookings (including blocked time), and current time. | P0 | Delivered | Slots match rules exactly; buffer included before closing boundary. |
| FR-AVAIL-02 | Booking window is next 30 days; same-day booking allowed with no minimum notice; past slots hidden. | P0 | Delivered | Date outside window rejected; today valid if slot not past. |
| FR-AVAIL-03 | Full appointment + buffer must fit inside working hours; cut-off slots not generated. | P0 | Delivered | Boundary tests pass; no slot crosses closing time. |
| FR-AVAIL-04 | Time off date produces no slots; location-specific hours override shared hours for that weekday. | P0 | Delivered | Day-off returns empty slots; per-location slots respect location rows or shared fallback. |
| FR-AVAIL-05 | `GET /api/availability?doctorId=&date=` returns `{ slots: [{ startAt, endAt, locationId }] }` for active tenants only. | P0 | Delivered | Inactive/unknown tenant or doctor returns not-found/business error; response schema matches. |

### 3.5 Booking

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-BOOK-01 | Patient selects date, slot, and location (default preselected if multiple); enters required name, phone, age; optional email. | P0 | Delivered | Client validates inline; server re-validates with zod. |
| FR-BOOK-02 | Phone must be valid Egyptian mobile and normalized to E.164; age 0–120; name 2–80 chars; email valid when present. | P0 | Delivered | Invalid phone/age/name rejected with clear message. |
| FR-BOOK-03 | Booking is auto-confirmed (no clinic approval) with status `confirmed`, chosen `location_id`, random unique `manage_token`. | P0 | Delivered | 201 response returns booking DTO + manageToken; no online payment. |
| FR-BOOK-04 | Server derives tenant/doctor/service/location and validates service/location belong to selected doctor. | P0 | Delivered | Client-supplied tenant/prices not trusted; mismatched service/location rejected 400. |
| FR-BOOK-05 | Double-booking is impossible under concurrency: partial unique index `(doctor_id, start_at)` plus exclusion constraint on overlapping `tstzrange(start_at, end_at)` for non-cancelled rows. | P0 | Delivered | Two simultaneous requests for same slot yield exactly one 201 and one 409; both DB error codes `23505`/`23P01` map to 409. |
| FR-BOOK-06 | On conflict, user sees clear message and slots refresh. | P0 | Delivered | UI shows "This time was just taken" and re-fetches availability. |
| FR-BOOK-07 | Booking creates confirmation + email reminder rows and triggers confirmation email after insert (failures logged without breaking booking). | P0 | Code delivered; live delivery Phase 2 (#16) | Reminder rows have `scheduled_at` now (confirmation) and `start_at − 24h` (email). |
| FR-BOOK-08 | Public booking route is rate-limited and rejects malformed JSON with typed error. | P0 | Delivered | Exceeding rate returns 429; zod errors return field error shape. |
| FR-BOOK-09 | Confirmation shows date/time (Cairo), doctor, service, chosen location address, manage link, and add-to-calendar option. | P0 | Delivered + `.ics` Phase 2 (#71) | Displayed values match booking row. |

### 3.6 Manage booking

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-MANAGE-01 | `/booking/<manage_token>` shows booking details without login; invalid/unknown token shows friendly not-found page. | P0 | Delivered | Token lookup works from email link and copy-link; no booking id exposed. |
| FR-MANAGE-02 | Manage page supports reschedule and cancel; cancelled bookings read-only. | P0 | Delivered | Cancelled state clear; reschedule action disabled/handled with 409. |
| FR-MANAGE-03 | Reschedule picks another free slot; update start/end atomically frees old slot; conflict guarded by DB constraints; unsent reminder rescheduled. | P0 | Delivered | Reschedule old slot becomes available; new slot unavailable returns 409; same-slot reschedule no-op returns 200. |
| FR-MANAGE-04 | Cancel sets status `cancelled`; slot freed; cancel idempotent. | P0 | Delivered | Second cancel returns 200 with cancelled booking. |
| FR-MANAGE-05 | Cancelled/blocked bookings reject reschedule with 409. | P0 | Delivered | Error messages clear; booking unchanged. |

### 3.7 Clinic dashboard

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-DASH-01 | Dashboard requires authentication; every query is tenant-scoped via RLS; doctor sees only own bookings; receptionist/manager see clinic bookings. | P0 | Delivered | Tenant A cannot read tenant B; doctor cannot see another doctor's calendar. |
| FR-DASH-02 | Day calendar view with one column per doctor, date switcher (prev/next/today), booking list with time, patient, phone, age, service, location, status, and location filter. | P0 | Delivered | Matches seeded/live data for selected day. |
| FR-DASH-03 | Staff can cancel booking; slot frees. | P0 | Delivered | Status changes to cancelled; removed from active calendar/availability. |
| FR-DASH-04 | Staff can add walk-in (name, phone, age, location, time); appears like online booking and respects overlap rules. | P0 | Delivered | Walk-in visible immediately; role checked (`receptionist`/`manager`/`owner`). |
| FR-DASH-05 | Staff can block a time range; blocked interval is visible on calendar and not bookable publicly. | P0 | Delivered | Block creates `blocked` row; public availability excludes overlapping slots. |
| FR-DASH-06 | Role permission checks enforced server-side for dashboard actions. | P0 | Delivered | Unauthorized role receives "Your role cannot do this." |

### 3.8 Settings and team

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-SET-01 | Authorized staff can edit doctor profile, service, locations, and working hours; changes reflect on public page/availability. | P0 | Delivered | Saves persist; deleting last location blocked; slots reflect new hours. |
| FR-SET-02 | Locations support add/edit/delete with default flag, address, map URL, phone. | P1 | Delivered | At least one location must remain for publish. |
| FR-SET-03 | Managers can edit working hours per weekday. | P1 | Delivered | Invalid intervals rejected. |
| FR-SET-04 | Managers can manage team: add/remove doctors and staff with roles `owner`/`manager`/`receptionist`/`doctor`. | P1 | Delivered | Role permissions enforced; doctor link stored when applicable. |
| FR-SET-05 | Non-manager roles cannot access team-management mutations. | P0 | Delivered | Server rejects unauthorized attempts. |

### 3.9 Email and reminders

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-REMIND-01 | Confirmation email sent once per booking after creation via Resend, containing doctor, date/time, booked location name/address, and manage link. | P0 | Phase 2 (#16) live verification | Exactly one email per booking; missing patient email skips and logs; provider failure retries once. |
| FR-REMIND-02 | Cancelled booking retains confirmation email; manage link shows cancelled state. | P1 | Delivered/verified | Link opens read-only cancelled booking. |
| FR-REMIND-03 | Hourly scheduler calls `GET /api/cron/reminders` protected by `CRON_SECRET`; finds confirmed bookings starting 23–25 hours ahead. | P0 | Code delivered; Phase 2 (#16) live verification | Invalid/missing secret in production returns 401/503; job returns summary counts. |
| FR-REMIND-04 | Reminder email sent exactly once per booking and includes doctor, date/time, booked location address, and Confirm + Cancel links using `manage_token`. | P0 | Code delivered; Phase 2 (#16) live verification | Second run sends nothing; sent_at marked after success/skip. |
| FR-REMIND-05 | Cancelled bookings are never reminded; reminders outside 23–25h window are skipped; bookings created <24h before start get no reminder. | P0 | Delivered | Unit tests cover window selection; cancelled skipped. |
| FR-REMIND-06 | Email failure is logged, retried once by sender, and never breaks booking; skipped if `RESEND_API_KEY` missing. | P0 | Delivered | Sender returns `{sent:false, skipped}`; booking still 201. |
| FR-REMIND-07 | Email uses booking's own location address (not another branch); links use root app URL + `/booking/<token>`. | P0 | Delivered | Templates tested with multi-location booking. |

### 3.10 AI clinic Q&A chatbot (Phase 2)

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-AI-01 | Floating chat widget is available on the public clinic page (bottom-right), with messages, quick prompts, input/send, typing animation, close controls, and accessible keyboard/mobile (360px) layout. | P0 | Phase 2 (#72) | Widget opens/closes; works on mobile; matches Klinic design tokens. |
| FR-AI-02 | Assistant answers clinic Q&A grounded in tenant data: doctors, specialties, services/durations, locations/addresses/phones, working hours, booking rules. | P0 | Phase 2 (#72) | Answers match seeded clinic facts; never invents doctors/services/hours. |
| FR-AI-03 | Server route `POST /api/ai/chat` accepts `{tenantId, messages}` (max last 10 messages, user content 1–1000 chars), validates with zod, rate-limits, and returns `{reply, suggestedDoctorId, emergency}`. | P0 | Phase 2 (#72) | Malformed/overlong input rejected; valid request returns structured response. |
| FR-AI-04 | LLM calls use Groq server-side (`GROQ_API_KEY`, model default `openai/gpt-oss-120b`); API key never reaches browser or logs. | P0 | Phase 2 (#72) | Client bundle has no key; model output parsed/validated; unknown doctor IDs rejected. |
| FR-AI-05 | Safety rules: never diagnose, prescribe, or reassure; emergency keywords immediately return `emergency: true` with red ER banner and no booking CTA, regardless of model output; disclaimer "not a diagnosis" always visible. | P0 | Phase 2 (#72) | Emergency phrase test shows banner/no booking button; disclaimer always rendered. |
| FR-AI-06 | If key is missing, model times out (>10s), errors, or returns invalid JSON, deterministic clinic FAQ fallback answers from tenant data without crashing. | P0 | Phase 2 (#72) | Fallback tests pass; no raw error shown to patient. |
| FR-AI-07 | When a doctor is suggested, show doctor card with Book CTA linking/scrolling to that doctor's booking form. | P1 | Phase 2 (#72) | Card uses allowed doctor ID only; CTA navigates to correct form. |
| FR-AI-08 | Update spec/AGENTS API contract; tests cover validation, emergency override, parsing/fallback, and widget states. | P0 | Phase 2 (#72) | Unit/component tests green. |

### 3.11 Analytics and CSV export (Phase 2)

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-AN-01 | Authenticated dashboard analytics page shows bookings today, this week (Mon–Sun), and this month; cancellation rate; upcoming confirmed count; per-doctor load; per-location split. | P1 | Phase 2 (#70) | Numbers match seeded data; date boundaries in Cairo timezone; blocked rows excluded from counts, cancelled counted in rate. |
| FR-AN-02 | Analytics are tenant-scoped and role-scoped: doctor sees only own data; manager/receptionist see clinic-wide. | P0 | Phase 2 (#70) | Cross-tenant data never shown; viewer role applied server-side. |
| FR-AN-03 | Simple CSS bar visualizations, empty states, mobile 360px, English only, no external chart library. | P1 | Phase 2 (#70) | Page usable at 360px; empty state shown when no data. |
| FR-AN-04 | CSV export for selected date range with columns date, time, patient name, phone, age, doctor, service, location, status; authenticated and tenant/role-scoped. | P1 | Phase 2 (#70) | Download filename includes range; rows match filters. |
| FR-AN-05 | CSV escaping prevents quoting breaks and formula injection (`=`, `+`, `-`, `@` prefixes guarded); no medical fields exist. | P0 | Phase 2 (#70) | Unit tests for quotes/commas/newlines/formula prefix. |

### 3.12 Calendar invite (`.ics`) (Phase 2)

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-CAL-01 | `GET /api/bookings/<token>/calendar.ics` returns RFC 5545 calendar for valid manage token; unknown token returns 404. | P1 | Phase 2 (#71) | Valid `.ics` imports into calendar; unknown token no data leak. |
| FR-CAL-02 | Event contains UID, DTSTAMP, UTC DTSTART/DTEND, SUMMARY (service + doctor), LOCATION (name + address), DESCRIPTION (manage link, no PHI), STATUS. | P1 | Phase 2 (#71) | Times render correctly in Cairo; escaping for commas/semicolons/backslashes/newlines; CRLF; line folding. |
| FR-CAL-03 | Confirmation and manage pages show "Add to calendar" for confirmed bookings; cancelled/blocked hides or disables it. | P1 | Phase 2 (#71) | Button downloads correct tokenized route; cancelled state has no download. |

### 3.13 Privacy / PDPL (Phase 2)

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-PRIV-01 | Public `/privacy` page explains data collected (account name/email; booking name/phone/age/optional email; clinic content; no medical records), purpose, processors (Supabase, Vercel, Resend, Groq), retention, patient rights, contact, last updated date. | P1 | Phase 2 (#69) | Page renders English/responsive and is linked from footer and auth pages. |
| FR-PRIV-02 | `docs/PDPL.md` documents data inventory/map, lawful basis/consent, processors/cross-border, retention, data-subject rights, breach/contact, and phase scope. | P1 | Phase 2 (#69) | Doc consistent with app; SRS links to it. |
| FR-PRIV-03 | No medical records/prescriptions are collected or stored anywhere; AI chat question text is processed by Groq only to answer clinic questions. | P0 | Delivered/Phase 2 docs | DB schema and UI contain no PHI fields; policy accurately states processors. |

### 3.14 Quality, testing and documentation (Phase 2)

| ID | Requirement | Priority | Status | Acceptance criteria |
|---|---|---|---|---|
| FR-QA-01 | Unit test suite passes on `main` with no expired-date/time-bomb tests. | P0 | Phase 2 (#19) | `npm test` green. |
| FR-QA-02 | Playwright E2E covers demo path: signup → onboarding (2 locations) → publish → public page → book → reschedule → cancel → dashboard → reminder links; runs in CI on PRs. | P0 | Phase 2 (#19) | `npm run test:e2e` passes locally and CI. |
| FR-QA-03 | CI runs lint, typecheck, unit tests, E2E, build on every PR; deploy verified on `klinic.website`; merged branches are retained for grading history. | P0 | Phase 2 (#19 + process) | CI green; no branch deletion; deployed flow works. |
| FR-QA-04 | SRS + UML diagrams (use case, class, sequence, state) in Markdown/Mermaid, consistent with schema/API. | P0 | Phase 2 (#73 + deliverables) | Docs render on GitHub and match implementation. |

---

## 4. Non-functional requirements

| ID | Category | Requirement | Verification |
|---|---|---|---|
| NFR-01 | Security — tenant isolation | Every tenant-owned table has RLS; every query filters by tenant; a query without tenant filter is a bug. Tenant A cannot read/write tenant B rows. | RLS policies in migrations; integration/manual cross-tenant test. |
| NFR-02 | Security — secrets | Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` may be exposed to browser. Service role, AI, email, and cron secrets are server-only and never committed. | Env schema split public/server; client bundle check; `.env.local` gitignored; `.env.example` documents names only. |
| NFR-03 | Security — API | Validate all input with zod; rate-limit signup/AI/booking; derive tenant/role/ownership server-side; tokenized manage links use 24 random bytes; cron protected by `CRON_SECRET`. | Route tests; code review. |
| NFR-04 | Privacy / PDPL | Data minimization: store only booking metadata (name, phone, age, optional email, service, time, location, status); no diagnosis/medical notes; privacy policy explains purpose/processors/retention/rights; processors limited to Supabase/Vercel/Resend/Groq. | Schema inspection; `/privacy` + `docs/PDPL.md` review. |
| NFR-05 | Reliability — booking | Double booking impossible under concurrent requests; conflict returns 409 and refreshes slots; reschedule/cancel atomic and idempotent where specified. | Unit/concurrency tests; DB constraints. |
| NFR-06 | Reliability — email | Emails sent at most once per purpose per booking; provider failures retry once then log without breaking booking; skipped reminders marked. | Unit tests; Resend delivery verification (#16). |
| NFR-07 | Reliability — AI | AI failure/timeout/invalid output never breaks booking or crashes chat; deterministic fallback responds from clinic data; emergency always escalates. | Unit tests with mocked errors/timeouts/key missing. |
| NFR-08 | Performance | Public page and API responses are fast on typical mobile connection; slot generation over 30-day window is pure O(days × hours × bookings) with no N+1; DB indexes on tenant/date/slot lookups; AI call timeout ~10s. | Code review; basic timing/manual check. |
| NFR-09 | Usability & accessibility | Mobile-first responsive layout works at 360px; keyboard-accessible controls; clear error/empty/loading states; English-only copy; semantic labels; visible focus and aria attributes where needed. | Manual 360px check; component tests; accessibility basics. |
| NFR-10 | Compatibility | Latest Chrome/Safari/Firefox mobile and desktop; time zone `Africa/Cairo` handled including DST; Egyptian phone formats normalized. | Playwright Chromium; unit tests for time/phone. |
| NFR-11 | Maintainability | TypeScript strict; Next.js App Router; Once UI + CSS tokens (no Tailwind/shadcn); pure availability engine with injected time; modular features; no debug logs/secrets; Conventional Commits + small PRs. | Lint/typecheck/build; code review. |
| NFR-12 | Testability / CI | Automated lint, typecheck, unit, E2E, build run on PRs and must be green before merge; tests deterministic (inject clock/future dates); specs traceable to issues. | GitHub Actions; local verification. |
| NFR-13 | Scalability / multi-tenancy | Subdomain host routing in one middleware; tenant resolution via host; RLS enforced; new tenants do not require code changes; schema supports many doctors/locations per tenant. | Architecture review; seeded multi-tenant data. |
| NFR-14 | Observability | Failures in email, reminder job, AI, and booking are logged server-side with context and safe fallback responses; API returns consistent error shapes (`fail`/`ok`). | Code review; tests. |
| NFR-15 | Deployability | Production deployed on Vercel at `klinic.website` with wildcard subdomains; environment variables configured per environment; main remains deployable. | Live URL verification; deployment notes. |

---

## 5. Constraints, assumptions and dependencies

- **Stack:** Next.js 15.5 (App Router) + TypeScript strict + Once UI + Supabase (Postgres, Auth, RLS) + Resend + Groq + Vercel + Vitest + Playwright + GitHub Actions.
- **Language:** English-only UI for this release; Arabic/RTL deferred.
- **Timezone:** All schedule semantics in `Africa/Cairo`; timestamps stored/transferred in UTC ISO format.
- **No PHI:** No diagnosis, prescriptions, medical notes, insurance, or lab data.
- **Third-party availability:** Booking/email/AI depend on Supabase/Resend/Groq being reachable; graceful fallbacks specified in NFR-06/NFR-07.
- **Browser security:** Supabase RLS and server-side role checks are the source of truth; client-side validation is UX only.

## 6. Acceptance and verification summary

- **Functional flow acceptance:** public page → availability → booking → confirmation screen/email → reschedule/cancel → dashboard update; doctor onboarding → publish → live subdomain page; AI chatbot clinic Q&A with safety behavior; analytics/CSV; `.ics` download; privacy page.
- **Automated verification:** `npm run lint && npm run typecheck && npm test && npm run build`; Playwright E2E demo path in CI (Phase 2 #19).
- **Manual checks:** two browsers cannot book same slot; tenant/doctor isolation; Resend delivery to real inbox; reminder links confirm/cancel; 360px mobile; deployed URL.
