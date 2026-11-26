---
title: "Phase 1 MVP Buildout"
description: "Everything still needed to ship the working ClinicBook demo: schema, APIs, routing, booking core, landing, auth/onboarding, public booking pages, dashboard/settings, email/AI, and the E2E gate."
status: pending
priority: P0
effort: "~30h across 4 members"
issue: null
issues: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
branch: "per-phase (see table)"
blockedBy: []
blocks: []
tags: [feature, frontend, backend, database, api, auth, infra, docs]
created: 2026-11-25
specs:
  - docs/specs/01-landing-and-onboarding.md
  - docs/specs/02-public-page-and-booking.md
  - docs/specs/03-dashboard-and-reminders.md
  - docs/specs/04-ai-service-suggestion.md
---

# Phase 1 MVP Buildout

## Overview

This is the **one plan that finishes the product**. The scaffold (#1) and the multi-tenant
theming layer (Spec 05, branch `feat/tenant-theming`) are already in progress. Everything
else — from the database to the deployed demo — is broken into ordered phases here, one
owner per phase, each phase = one issue = one branch = one PR.

Goal: a **working app, not a perfect one**. Every phase has an explicit **MVP cut** — the
smallest version that satisfies the spec's acceptance checklist and lets the next member
unblock. Skip polish until the demo path is green.

**MVP simplification:** the earlier multi-tenant preset/template theming work was never
committed and is deferred. The MVP uses the merged base design system (`globals.css`,
`DESIGN.md`) with **one fixed public layout and one base theme**. No preset registry, no
theme picker, no `ThemeInit` per-tenant injection. This is the "working app, not perfect"
path; multi-tenant theming returns in Phase 2.

## Goals

| # | Goal | Priority |
|---|------|----------|
| 1 | Two tenants can exist in the DB with correct tenant isolation (RLS) | P0 |
| 2 | All five API contracts exist as stubs, then become real | P0 |
| 3 | Host routing + theme resolution serve the right page per subdomain | P0 |
| 4 | The availability engine and atomic booking core are correct and tested | P0 |
| 5 | A visitor can go landing → signup → onboarding → live page | P0 |
| 6 | A patient can book, manage, reschedule and cancel in under a minute | P0 |
| 7 | The clinic can see the day, add walk-ins, block slots and edit settings | P0 |
| 8 | Confirmation email, 24h reminder and the AI suggestion work safely | P0 |
| 9 | E2E suite, docs and a deployed URL prove the demo end-to-end | P0 |

## Locked MVP decisions

| Decision | Choice |
|---|---|
| Demo scope | Phase 1 capabilities only; no payments, reviews, WhatsApp/SMS, waitlist |
| Language | English only, `lang="en" dir="ltr"` |
| UI | Once UI + base design system; one fixed public layout (presets deferred) |
| Time zone | Africa/Cairo everywhere |
| Booking | Auto-confirmed, one patient per slot, unique `(doctor_id, start_at)` |
| Patient fields | name, phone, age only — no medical data |
| Auth | Supabase email/password for staff; magic link for optional patient account |
| Email | One provider wrapper (`src/lib/email`); dev logs to console when no key |
| AI | One server route, strict JSON, server-only key, hard emergency override |
| Deploy | Vercel `dxb1`, wildcard subdomain; once it fails, demo on localhost + note blocker |

## Critical path

```
1 (foundation) → 2 (DB/RLS) → 3 (API stubs) → 4 (host routing)
                                          │
        ┌─────────────────────────────────┼─────────────────────────────┐
        ▼                                 ▼                             ▼
  5 (booking core)                  6 (landing)                 7 (auth/onboarding)
        │                                                             │
        ├──────────────────┬──────────────────┬───────────────────────┘
        ▼                  ▼                  ▼
  8 (public/booking)  9 (dashboard/settings) 10 (email/AI)
        └──────────────────┴──────────────────┴────────────► 11 (E2E/docs/deploy)
```

**Merge order that unblocks everyone first:** 1 → 2 → 3. After 3, members can build UI
against stubs while Mena finishes 4/5 in parallel.

## Phases

| # | Phase | Owner | Issues | Branch | Depends on |
|---|-------|-------|--------|--------|------------|
| 1 | [Foundation + design system](./phase-01-start.md) | Mena | #1 | `main` (merged) | — |
| 2 | [DB schema + RLS](./phase-02-db-schema-rls.md) | Mena | #2 | `feat/db-schema-rls` | 1 |
| 3 | [API contracts (stubs → real)](./phase-03-api-contracts.md) | Mena | #6 | `feat/api-contracts` | 2 |
| 4 | [Host routing + theme resolution](./phase-04-host-routing-theme.md) | Mena | #3 | `feat/subdomain-middleware` | 1, 3 |
| 5 | [Availability + atomic booking core](./phase-05-availability-and-booking-core.md) | Mena | #4, #5 | `feat/availability-engine` | 2 |
| 6 | [Landing page](./phase-06-landing-page.md) | Mena | #7 | `feat/landing-page` | 1 |
| 7 | [Signup + onboarding + patient account](./phase-07-signup-onboarding.md) | Joliano | #8, #9, #18 | `feat/signup` | 2, 3 |
| 8 | [Public page + booking + manage UI](./phase-08-public-page-booking-ui.md) | Abanob | #20, #12, #13 | `feat/public-doctor-page` | 3, 4, 5 |
| 9 | [Dashboard + settings](./phase-09-dashboard-settings.md) | Andrew | #14, #15, #10, #11 | `feat/dashboard-calendar` | 2, 3 |
| 10 | [Email/reminders + AI](./phase-10-email-reminders-ai.md) | Mena | #16, #17 | `feat/email-and-reminders` | 3, 5 |
| 11 | [E2E + docs + deploy](./phase-11-e2e-docs-deploy.md) | Mena | #19 | `test/e2e-suite` | 7, 8, 9, 10 |

## Ownership matrix (summary)

| Owner | Phases | Folders (from member briefs) |
|---|---|---|
| **Mena (Leader)** | 1, 2, 3, 4, 5, 6, 10, 11 | `supabase/migrations/**`, `src/lib/**`, `src/middleware.ts`, `src/features/{availability,booking/core,ai,reminders,theme,tenant-page/core}/**`, `src/server/api/**`, `src/app/(marketing)/**`, `tests/e2e/**`, `src/components/**`, `.github/**` |
| **Joliano** | 7 | `src/app/(auth)/**`, `src/app/onboarding/**`, `src/features/auth/**`, `src/features/tenant/**` |
| **Abanob** | 8 | `src/app/[slug]/**` + `src/app/s/[slug]/**`, `src/app/booking/[token]/**` + `src/app/s/[slug]/booking/[token]/**`, `src/features/doctor-page/**`, `src/features/booking/ui/**`, `src/features/tenant-page/{sections,templates}/**` |
| **Andrew** | 9 | `src/app/dashboard/**`, `src/features/dashboard/**`, `src/features/settings/**` |

Each member's brief (`docs/members/*.md`) now links straight to their phase(s) — see the
**"Your phase files"** block added to every brief.

## Issue → phase map

| Issue | Phase | Owner |
|---|---|---|
| #1 Scaffold + CI + Vercel | 1 (done) | Mena |
| #2 DB schema + RLS | 2 | Mena |
| #3 Subdomain middleware | 4 | Mena |
| #4 Availability engine | 5 | Mena |
| #5 Atomic booking | 5 | Mena |
| #6 API contracts | 3 | Mena |
| #7 Landing page | 6 | Mena |
| #8 Signup + slug | 7 | Joliano |
| #9 Onboarding + publish | 7 | Joliano |
| #10 Settings profile/service/locations/hours | 9 | Andrew |
| #11 Settings staff/doctors | 9 | Andrew |
| #12 Slot picker + booking form | 8 | Abanob |
| #13 Manage/reschedule/cancel | 8 | Abanob |
| #14 Dashboard calendar + list | 9 | Andrew |
| #15 Walk-ins + block slot | 9 | Andrew |
| #16 Confirmation email + reminder | 10 | Mena |
| #17 AI suggestion | 10 | Mena |
| #18 Patient account | 7 | Joliano |
| #19 E2E suite | 11 | Mena |
| #20 Public doctor page | 8 | Abanob |

## Verification commands (every PR)

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Phase 11 adds `npm run test:e2e`.

## Demo script (60s, after Phase 11)

Landing → sign up → onboarding with **two locations** → publish → open `<slug>.<domain>` →
book a slot → confirmation shows the right address → dashboard shows the booking →
reminder email with working confirm/cancel links → "Not sure what to book?" AI suggestion.

## Definition of Done (whole plan)

- [ ] All issues #2–#20 merged through reviewed PRs, one per issue.
- [ ] CI green (lint, typecheck, unit, build); E2E green.
- [ ] Demo script passes from a clean browser on the deployed URL (or documented local fallback).
- [ ] Tenant A cannot read/write Tenant B (RLS integration test).
- [ ] Two browsers cannot book the same slot.
- [ ] No secrets in the client bundle; AI key server-only.
- [ ] `AGENTS.md`, `DESIGN.md`, specs and member briefs link to this plan.

## Non-goals

Payments, pricing, reviews, WhatsApp/SMS, waitlist, telemedicine, EMR, medical notes,
Arabic/RTL (Phase 2), tenant-editable CSS, draft/publish workflow, and **multi-tenant
preset/template theming (deferred to Phase 2)**.

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Vercel wildcard subdomain blocked (Hobby limit/domain) | Demo on localhost with `*.localhost`; document deploy blocker like #23 |
| Members blocked waiting on Mena | Phase 3 ships stubs first; UI builds against stubs |
| Resend/email provider missing | `src/lib/email` logs to console when no key; demo reads the log |
| AI provider missing | Fallback to default doctor + urgency `routine`; never blocks booking |
| RLS mistakes leak data | Integration test per phase 2/9: anon + cross-tenant |
| Scope creep / "perfect" | Each phase has an explicit MVP cut; polish only after demo path works |
