# Leader — Foundation, Landing, AI, Email & Core

## One-line

You build the foundation everyone stands on, the landing page, the AI feature, the email/reminder engine, the E2E suite, and the hard booking core. You also review every PR.

## Read first

- [`AGENTS.md`](../../AGENTS.md)
- [`docs/PROJECT.md`](../PROJECT.md)
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **landing page section only**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **availability engine + booking rules**
- [`Spec 03 — Clinic Dashboard & Reminders`](../specs/03-dashboard-and-reminders.md) — **confirmation email + reminder sections**
- [`Spec 04 — AI Service Suggestion`](../specs/04-ai-service-suggestion.md)

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 1 | Scaffold Next.js + CI + Vercel | P0 | — |
| 2 | DB schema + RLS policies | P0 | 1 |
| 3 | Subdomain middleware | P0 | 1 |
| 4 | Availability engine + unit tests | P0 | 2 |
| 5 | Atomic booking + concurrency test | P0 | 2 |
| 6 | Publish 5 API route contracts | P0 | 1 |
| 7 | Landing page AR/EN | P0 | 1 |
| 16 | Confirmation email + 24h reminder job | P0 | 5, 6 |
| 17 | AI symptom → doctor/service panel | P1 | 6 |
| 19 | E2E test suite | P0 | 12, 13, 14, 20 |

## You own (folders/files)

```
supabase/migrations/**
src/lib/supabase/**
src/middleware.ts
src/features/availability/**
src/features/booking/core/**
src/server/api/**
src/app/(marketing)/**
src/features/ai/**
src/features/reminders/**
src/lib/email/**
tests/e2e/**
src/components/ui/**            # shared UI, everyone uses it
.github/workflows/**
vercel.json
.env.example
```

## You must NOT touch

- `src/app/(auth)/**`, `src/app/onboarding/**`, `src/features/auth/**`, `src/features/tenant/**` — Joliano Raafta
- `src/app/[slug]/**`, `src/app/booking/[token]/**`, `src/features/doctor-page/**`, `src/features/booking/ui/**` — Abanob Reda
- `src/app/dashboard/**` (including `settings/`), `src/features/dashboard/**`, `src/features/settings/**` — Andrew Nagy

## Contracts you publish on Day 1

```
GET  /api/availability?doctorId=&date=        → { slots: [...] }
POST /api/bookings                            → { booking, manageToken }   # also sends confirmation email
POST /api/bookings/[token]/reschedule         → { booking }
POST /api/bookings/[token]/cancel             → { booking }
POST /api/ai/suggest                          → { doctorId, urgency, reason }
```

Ship these as stubs first so A/B/C can build in parallel.

## What "done" means

- `main` always deploys.
- Every tenant-owned table has RLS.
- Availability and booking have unit + concurrency tests.
- Landing page works in AR/EN and at 360px.
- A booking triggers a confirmation email with the correct details and manage link.
- One reminder email is sent 24h before, never twice.
- AI panel never exposes the API key and always shows the disclaimer.
- E2E suite is green and covers booking + dashboard.
- Every member PR reviewed within 24h.

## Day plan

- **Day 1:** scaffold, CI green, Supabase project, schema + RLS, subdomain middleware, API stubs, shared UI, landing page, email stub.
- **Day 2:** availability engine, atomic booking, confirmation email, reminder job, review PRs.
- **Day 3:** AI panel, E2E suite, integration fixes, wildcard domain deploy, demo script.

## Demo (60s)

Landing page → sign up → seeded doctor page → book → **confirmation email arrives** → dashboard shows it → **reminder email** with working confirm/cancel links → AI suggestion.

## Checklist before the demo

- [ ] `main` green and E2E green
- [ ] Wildcard subdomain resolves in production
- [ ] Two browsers cannot book the same slot
- [ ] Confirmation email sent once per booking
- [ ] Reminder email sent once, 24h before
- [ ] AI key is server-only
- [ ] No member is blocked
