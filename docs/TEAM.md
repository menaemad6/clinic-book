# TEAM.md — Work Division

## Principle

The **Leader** owns the foundation, landing page, AI, email/reminders, E2E tests, and the hard core. The three members own one clear area each. No one edits another person's folder without an issue and a comment.

> GitHub issue numbers are the source of truth. The table below matches the live repo.

Fill in real names/GitHub handles below before assigning A/B/C.

| Code | Name | GitHub |
|---|---|---|
| Leader | Mena Emad | menaemad6 |
| A | | |
| B | | |
| C | | |

## Member briefs

- [Leader — Foundation, Landing, AI, Email & Core](members/LEADER.md)
- [Member A — Account & Onboarding](members/MEMBER-A.md)
- [Member B — Patient Side](members/MEMBER-B.md)
- [Member C — Clinic Side](members/MEMBER-C.md)

## Ownership

| Owner | Owns | Delivers |
|---|---|---|
| **Leader** | Foundation + landing + AI + email + tests + hard core | Scaffold, CI, Vercel, Supabase schema + RLS, auth base, subdomain middleware, availability engine, atomic booking, API contracts, landing page, AI service suggestion, confirmation email + 24h reminder, E2E test suite, PR reviews |
| **Member A** | Account & onboarding | Signup, onboarding wizard, optional patient account |
| **Member B** | Patient side | Public doctor page, availability calendar, booking form, confirmation, manage/reschedule/cancel |
| **Member C** | Clinic side | Dashboard (day calendar, walk-ins, block slot), settings (profile, service, locations, hours, staff/doctors) |

## What only the Leader touches

- `supabase/migrations/**` — schema + RLS
- `src/lib/supabase/**` — clients
- `src/middleware.ts` — subdomain routing
- `src/features/availability/**` — slot engine
- `src/features/booking/core/**` — atomic booking
- `src/server/api/**` — route contracts
- `src/app/(marketing)/**` — landing page
- `src/features/ai/**` — AI service suggestion
- `src/features/reminders/**` — reminder + confirmation email engine
- `src/lib/email/**` — email templates and sender
- `tests/e2e/**` — E2E suite
- `.github/workflows/**`, `vercel.json`, `.env.example`

## API contracts (published Day 1)

```
GET  /api/availability?doctorId=&date=        → { slots: [...] }
POST /api/bookings                            → { booking, manageToken }   # also sends confirmation email
POST /api/bookings/[token]/reschedule         → { booking }
POST /api/bookings/[token]/cancel             → { booking }
POST /api/ai/suggest                          → { doctorId, urgency, reason }
```

## Issue list (live GitHub numbers)

| # | Issue | Owner | Area | Priority | Depends on |
|---|---|---|---|---|---|
| 1 | Scaffold Next.js + CI + Vercel | Leader | infra | P0 | — |
| 2 | DB schema + RLS policies | Leader | db | P0 | 1 |
| 3 | Subdomain middleware | Leader | infra | P0 | 1 |
| 4 | Availability engine + unit tests | Leader | booking | P0 | 2 |
| 5 | Atomic booking + concurrency test | Leader | booking | P0 | 2 |
| 6 | Publish 5 API route contracts | Leader | api | P0 | 1 |
| 7 | Landing page AR/EN | Leader | landing | P0 | 1 |
| 8 | Signup with slug validation | A | auth | P0 | 2, 6 |
| 9 | 5-step onboarding wizard + publish | A | onboarding | P0 | 8 |
| 10 | Settings: profile, service, locations, hours | C | settings | P1 | 2, 6 |
| 11 | Settings: staff + doctors (clinic) | C | settings | P1 | 10 |
| 12 | Slot picker + booking form | B | booking | P0 | 4, 6 |
| 13 | Manage/reschedule/cancel page | B | booking | P0 | 5, 12 |
| 14 | Dashboard day calendar + list | C | dashboard | P0 | 2, 6 |
| 15 | Walk-ins + block slot | C | dashboard | P0 | 14 |
| 16 | Confirmation email + 24h reminder job | Leader | reminders | P0 | 5, 6 |
| 17 | AI symptom → doctor/service panel | Leader | ai | P1 | 6 |
| 18 | Optional patient account + my bookings | A | auth | P1 | 8 |
| 19 | E2E test suite | Leader | tests | P0 | 12, 13, 14, 20 |
| 20 | Public doctor page | B | page | P0 | 2, 6 |

## Day plan

**Day 1**
- Leader: scaffold, CI green, Supabase project, schema + RLS, subdomain middleware, publish API stubs, shared UI, landing page, email stub.
- A: signup form (static), onboarding screens, patient-account shell.
- B: public page layout + calendar shell (mock slots).
- C: dashboard shell + settings screens.

**Day 2**
- Leader: availability engine, atomic booking, confirmation email, reminder job, review.
- A: signup wired to DB, onboarding wired, publish flow, optional patient account.
- B: wire booking, confirmation, manage page.
- C: walk-ins, block slot, settings (profile/service/locations/hours).

**Day 3**
- Leader: AI panel, E2E suite, integration fixes, wildcard domain deploy, demo script.
- A: patient-account polish, RTL/mobile.
- B: booking polish + conflict state.
- C: settings (staff/doctors), RTL/mobile.

## Rules

1. One issue → one branch → one PR.
2. PR ≤ 400 lines.
3. No edits to another person's folder without an issue + comment.
4. Shared UI is the Leader's; request changes via issue.
5. Daily sync note in `docs/scrum/` — done / next / blockers.
6. Leader reviews A/B/C; members review each other's second PR.
7. Done = merged, CI green, tested, works on the deployed URL, issue closed, board updated.
