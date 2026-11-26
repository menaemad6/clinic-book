# Joliano Raafta — Account & Onboarding

## One-line

You own everything a doctor does **before patients arrive**: signup, the onboarding wizard that creates the page, and the optional patient account.

## Your implementation plan

Master plan: [`plans/261125-2355-phase1-mvp-buildout/plan.md`](../../plans/261125-2355-phase1-mvp-buildout/plan.md)

Your phase:

| Phase | File | Issues |
|---|---|---|
| 7 | [Signup + onboarding + patient account](../../plans/261125-2355-phase1-mvp-buildout/phase-07-signup-onboarding.md) | #8, #9, #18 |

Multi-tenant preset theming is deferred; onboarding only needs profile, locations, service and hours, plus the default base look.

## Unblock status (2026-11-26)

**You are not blocked — start now.** On `main` today:

- **Ready:** scaffold (#1), base design system (#26), full schema + RLS + seed (#2, `supabase/migrations/`), API stubs (#6, `src/server/api/`).
- **Yours to build:** signup (#8), onboarding (#9), patient account (#18). Auth is your slice — nothing waits on Mena for it.
- **Missing, not blocking:** Supabase keys are empty in `.env.local` (Mena must add them). Create auth users and tenants **server-side** with the service-role client; never trust client `tenant_id`.

**Rule if something is missing or stubbed:** build your slice anyway against the documented contract — the SQL in `supabase/migrations/` and the types/schemas in `src/server/api/schemas.ts`. Isolate any fake with a small adapter so Mena can swap it in. Do not invent a parallel API. Open the PR; Mena reviews and fixes any integration mismatch properly.

## Read first

- [`AGENTS.md`](../../AGENTS.md) — rules, current state, task loop, API shapes
- [`docs/PROJECT.md`](../PROJECT.md) — especially §8 data model
- [`docs/GIT_WORKFLOW.md`](../GIT_WORKFLOW.md)
- [`Spec 01 — Landing Page, Signup & Onboarding`](../specs/01-landing-and-onboarding.md) — **signup + onboarding sections**
- [`Spec 02 — Public Doctor Page & Booking`](../specs/02-public-page-and-booking.md) — **"Optional patient account" section**

## Prerequisites

- Issue **#1 (scaffold)** is merged and `package.json` exists. **If not, stop.**
- You are added as a collaborator on `menaemad6/clinic-book`.
- You ran `git pull`, `npm install`, and have `.env.local`.

## You own (issues)

| # | Issue | Priority | Depends on |
|---|---|---|---|
| 8 | Signup with slug validation | P0 | 2, 6 |
| 9 | 5-step onboarding wizard + publish | P0 | 8 |
| 18 | Optional patient account + my bookings | P1 | 8 |

## Start here (do them in this order)

| Order | Issue | Branch | PR title |
|---|---|---|---|
| 1 | #8 | `feat/signup` | `feat(auth): signup with slug validation` |
| 2 | #9 | `feat/onboarding` | `feat(onboarding): wizard and publish` |
| 3 | #18 | `feat/patient-account` | `feat(auth): optional patient account` |

For each: move the issue to **In Progress** → branch from `main` → build → verify → PR (`Closes #N`) → move to **In Review** → request `@menaemad6`. **Do not merge.**

## You own (folders/files)

```
src/app/(auth)/**
src/app/onboarding/**
src/features/auth/**
src/features/tenant/**
```

## You must NOT touch

- `supabase/migrations/**`, `src/lib/supabase/**`, `src/middleware.ts` — Mena
- `src/app/(marketing)/**`, `src/features/ai/**`, `src/features/reminders/**`, `tests/e2e/**` — Mena
- `src/app/[slug]/**`, `src/app/booking/[token]/**` — Abanob Reda
- `src/app/dashboard/**` (including `settings/`), `src/features/dashboard/**`, `src/features/settings/**` — Andrew Nagy

## What you depend on from Mena

- Tables `tenants`, `users`, `doctors`, `locations`, `services`, `working_hours`, `patients`.
- RLS policies for tenant reads/writes.
- Shared Once UI components in `src/components/**`.
- Subdomain middleware (you preview the slug; you do not implement routing).

## What "done" means

- A visitor can sign up and receive a valid tenant + slug.
- Duplicate email, duplicate slug, and reserved slug are rejected with clear messages.
- Onboarding saves progress and cannot publish without profile + service + one location + hours.
- Onboarding supports **two or more locations**.
- Publishing makes the page reachable at `<slug>.<domain>`.
- Optional patient account shows the patient's bookings.
- English copy and 360px mobile pass.

## Verify before every PR

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Manual:
- Signup with `www` or a taken slug → clear error.
- Onboarding with 2 locations → publish → live page loads.
- Patient account shows a booking.

## Day plan

- **Day 1:** signup form (static), onboarding screens, patient-account shell.
- **Day 2:** signup wired to DB, onboarding wired, publish flow, optional patient account.
- **Day 3:** patient-account polish, mobile.

## Demo (60s)

Sign up → pick a subdomain → onboarding with **two locations** → publish → open the live page URL → sign in as a patient and see a booking.

## Checklist before the demo

- [ ] Duplicate slug shows a clear error
- [ ] Publish blocked with zero locations
- [ ] Live page loads after publish
- [ ] Patient account shows bookings
- [ ] English copy reviewed
- [ ] No cross-tenant data visible

## If blocked

Comment on the issue with what you tried and the exact error, and tag `@menaemad6`. Do not guess product behavior.
