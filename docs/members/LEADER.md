# Mena Emad (Leader) — Foundation, Landing, AI, Email & Core

## One-line

You build the foundation everyone stands on, the landing page, the AI feature, the email/reminder engine, the E2E suite, and the hard booking core. You also review and merge every PR.

## Your implementation plan

Master plan: [`plans/261125-2355-phase1-mvp-buildout/plan.md`](../../plans/261125-2355-phase1-mvp-buildout/plan.md)

Your phases (do them in this order — Phase 1/2/3 unblock everyone):

| Phase | File | Issues |
|---|---|---|
| 1 | [Foundation + design system](../../plans/261125-2355-phase1-mvp-buildout/phase-01-start.md) | #1 (done) |
| 2 | [DB schema + RLS](../../plans/261125-2355-phase1-mvp-buildout/phase-02-db-schema-rls.md) | #2 (done) |
| 3 | [API contracts](../../plans/261125-2355-phase1-mvp-buildout/phase-03-api-contracts.md) | #6 (done) |
| 4 | [Host routing](../../plans/261125-2355-phase1-mvp-buildout/phase-04-host-routing-theme.md) | #3 |
| 5 | [Availability + atomic booking core](../../plans/261125-2355-phase1-mvp-buildout/phase-05-availability-and-booking-core.md) | #4, #5 |
| 6 | [Landing page](../../plans/261125-2355-phase1-mvp-buildout/phase-06-landing-page.md) | #7 |
| 10 | [Email/reminders + AI](../../plans/261125-2355-phase1-mvp-buildout/phase-10-email-reminders-ai.md) | #16, #17 |
| 11 | [E2E + docs + deploy](../../plans/261125-2355-phase1-mvp-buildout/phase-11-e2e-docs-deploy.md) | #19 |

Multi-tenant preset theming is **deferred for the MVP**; Phase 1 is the merged base design system (#26).

## Unblock status (2026-11-26)

**Merged on `main`:** #1 scaffold, #26 base design system, #2 schema + RLS + seed, #6 API stubs, the buildout plan. Members can start.

**Still yours (publish in this order to unblock the rest):** #3 host routing → #4 availability engine + #5 atomic booking (replace the stubs) → #7 landing → #16 email/reminders + #17 AI → #19 E2E/deploy.

**Before members can run data features:** add Supabase keys to `.env.local` (currently empty) and apply `supabase/migrations/*` + `supabase/seed.sql`. Deploy: PR #24 (fra1) is still open.

**Team rule:** if a member needs something not yet built, they implement their slice against the documented contract and open the PR. You review and fix integration properly — nobody waits.

## Read first

- [`AGENTS.md`](../../AGENTS.md) — rules, current state, task loop, API shapes
- [`docs/PROJECT.md`](../PROJECT.md)
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **landing page section only**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **availability engine + booking rules**
- [`Spec 03 — Clinic Dashboard & Reminders`](../specs/03-dashboard-and-reminders.md) — **confirmation email + reminder sections**
- [`Spec 04 — AI Service Suggestion`](../specs/04-ai-service-suggestion.md)

## Prerequisites

- You are the repo admin on `menaemad6/clinic-book`.
- You have a Supabase project and a Vercel account.
- You will add Joliano, Abanob, and Andrew as collaborators before they start.
- You ran `git pull`, `npm install`, and have `.env.local`.

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 1 | Scaffold Next.js + CI + Vercel | P0 | — |
| 2 | DB schema + RLS policies | P0 | 1 |
| 3 | Subdomain middleware | P0 | 1 |
| 4 | Availability engine + unit tests | P0 | 2 |
| 5 | Atomic booking + concurrency test | P0 | 2 |
| 6 | Publish 5 API route contracts | P0 | 1 |
| 7 | Landing page (English) | P0 | 1 |
| 16 | Confirmation email + 24h reminder job | P0 | 5, 6 |
| 17 | AI symptom → doctor/service panel | P1 | 6 |
| 19 | E2E test suite | P0 | 12, 13, 14, 20 |

## Start here (do them in this order)

| Order | Issue | Branch | PR title |
|---|---|---|---|
| 1 | #1 | `chore/scaffold` | `chore(infra): scaffold Next.js + CI + Vercel` |
| 2 | #2 | `feat/db-schema-rls` | `feat(db): schema and RLS policies` |
| 3 | #6 | `feat/api-contracts` | `feat(api): publish route contracts` |
| 4 | #3 | `feat/subdomain-middleware` | `feat(infra): subdomain middleware` |
| 5 | #4 | `feat/availability-engine` | `feat(booking): availability engine` |
| 6 | #5 | `feat/atomic-booking` | `feat(booking): atomic booking` |
| 7 | #7 | `feat/landing-page` | `feat(landing): marketing page` |
| 8 | #16 | `feat/email-and-reminders` | `feat(reminders): confirmation email and 24h reminder` |
| 9 | #17 | `feat/ai-suggestion` | `feat(ai): symptom to doctor suggestion` |
| 10 | #19 | `test/e2e-suite` | `test(e2e): cover the demo path` |

**Order matters:** #1, #2, and #6 unblock everyone. Merge those first.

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
src/components/**               # shared Once UI compositions
.github/workflows/**
vercel.json
.env.example
src/resources/once-ui.config.ts
```

## You must NOT touch

- `src/app/(auth)/**`, `src/app/onboarding/**`, `src/features/auth/**`, `src/features/tenant/**` — Joliano Raafta
- `src/app/[slug]/**`, `src/app/booking/[token]/**`, `src/features/doctor-page/**`, `src/features/booking/ui/**` — Abanob Reda
- `src/app/dashboard/**` (including `settings/`), `src/features/dashboard/**`, `src/features/settings/**` — Andrew Nagy

## Contracts you publish on Day 1

```http
GET  /api/availability?doctorId=&date=        → { slots: [...] }
POST /api/bookings                            → { booking, manageToken }   # also sends confirmation email
POST /api/bookings/[token]/reschedule         → { booking }
POST /api/bookings/[token]/cancel             → { booking }
POST /api/ai/chat                             → { reply, suggestedDoctorId, emergency }
```

Ship these as stubs first so Joliano, Abanob, and Andrew can build in parallel.

## What "done" means

- `main` always deploys.
- Every tenant-owned table has RLS.
- Availability and booking have unit + concurrency tests.
- Landing page works in English and at 360px.
- A booking triggers a confirmation email with the correct details and manage link.
- One reminder email is sent 24h before, never twice.
- AI panel never exposes the API key and always shows the disclaimer.
- E2E suite is green and covers booking + dashboard.
- Every member PR reviewed within 24h.

## Verify before every PR

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Manual:
- Two browsers cannot book the same slot.
- Tenant A cannot read tenant B (RLS test).
- Confirmation email arrives once; reminder arrives once.
- E2E suite passes.

## Day plan

- **Day 1:** scaffold, CI green, Supabase project, schema + RLS, subdomain middleware, API stubs, shared Once UI components, landing page, email stub.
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

## If blocked

Comment on the issue with what you tried and the exact error. Since you are the reviewer, ask a member to review your PRs where possible; if none is available, note it in the PR.
