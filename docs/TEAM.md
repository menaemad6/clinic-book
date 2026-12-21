# TEAM.md — Work Division

## Principle

The **Leader** owns the foundation, landing page, AI, email/reminders, E2E tests, and the hard core. The three members own one clear area each. No one edits another person's folder without an issue and a comment.

> GitHub issue numbers are the source of truth. The table below matches the live repo.

| Code | Name | GitHub |
|---|---|---|
| Leader | Mena Emad | menaemad6 |
| A | Joliano Raafta | |
| B | Abanob Reda | |
| C | Andrew Nagy | |

## Before members start (blockers)

- [ ] #1 scaffold merged so `package.json` exists on `main`
- [ ] Fill Joliano's, Abanob's, and Andrew's GitHub handles above
- [ ] Invite all three as repo collaborators (Settings → Collaborators → Add people)
- [ ] Give them access to the Project board
- [ ] Each member runs `git pull`, `npm install`, `npm run dev` and confirms it works

## Member briefs

Each brief links to that member's phase files in the master plan.

- [Mena Emad (Leader) — Foundation, Landing, AI, Email & Core](members/LEADER.md)
- [Joliano Raafta — Account & Onboarding](members/JOLIANO-RAAFTA.md)
- [Abanob Reda — Patient Side](members/ABANOB-REDA.md)
- [Andrew Nagy — Clinic Side](members/ANDREW-NAGY.md)

> **Master implementation plan:** [`plans/261125-2355-phase1-mvp-buildout/plan.md`](../plans/261125-2355-phase1-mvp-buildout/plan.md) — all phases for issues #2–#20, owner per phase, MVP cuts, acceptance criteria.

## Ownership

| Owner | Owns | Delivers |
|---|---|---|
| **Mena Emad (Leader)** | Foundation + landing + AI + email + tests + hard core | Scaffold, CI, Vercel, Supabase schema + RLS, auth base, subdomain middleware, availability engine, atomic booking, API contracts, landing page, AI service suggestion, confirmation email + 24h reminder, E2E test suite, PR reviews |
| **Joliano Raafta** | Account & onboarding | Signup, onboarding wizard, optional patient account |
| **Abanob Reda** | Patient side | Public doctor page, availability calendar, booking form, confirmation, manage/reschedule/cancel |
| **Andrew Nagy** | Clinic side | Dashboard (day calendar, walk-ins, block slot), settings (profile, service, locations, hours, staff/doctors) |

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
POST /api/ai/chat                             → { reply, suggestedDoctorId, emergency }
```

## Issue list (live GitHub numbers)

| # | Issue | Owner | Area | Priority | Depends on |
|---|---|---|---|---|---|
| 1 | Scaffold Next.js + CI + Vercel | Mena | infra | P0 | — |
| 2 | DB schema + RLS policies | Mena | db | P0 | 1 |
| 3 | Subdomain middleware | Mena | infra | P0 | 1 |
| 4 | Availability engine + unit tests | Mena | booking | P0 | 2 |
| 5 | Atomic booking + concurrency test | Mena | booking | P0 | 2 |
| 6 | Publish 5 API route contracts | Mena | api | P0 | 1 |
| 7 | Landing page (English) | Mena | landing | P0 | 1 |
| 8 | Signup with slug validation | Joliano | auth | P0 | 2, 6 |
| 9 | 5-step onboarding wizard + publish | Joliano | onboarding | P0 | 8 |
| 10 | Settings: profile, service, locations, hours | Andrew | settings | P1 | 2, 6 |
| 11 | Settings: staff + doctors (clinic) | Andrew | settings | P1 | 10 |
| 12 | Slot picker + booking form | Abanob | booking | P0 | 4, 6 |
| 13 | Manage/reschedule/cancel page | Abanob | booking | P0 | 5, 12 |
| 14 | Dashboard day calendar + list | Andrew | dashboard | P0 | 2, 6 |
| 15 | Walk-ins + block slot | Andrew | dashboard | P0 | 14 |
| 16 | Confirmation email + 24h reminder job | Mena | reminders | P0 | 5, 6 |
| 17 | AI symptom → doctor/service panel | Mena | ai | P1 | 6 |
| 18 | Optional patient account + my bookings | Joliano | auth | P1 | 8 |
| 19 | E2E test suite | Mena | tests | P0 | 12, 13, 14, 20 |
| 20 | Public doctor page | Abanob | page | P0 | 2, 6 |

## Day plan

**Day 1**
- Mena: scaffold, CI green, Supabase project, schema + RLS, subdomain middleware, publish API stubs, shared UI, landing page, email stub.
- Joliano: signup form (static), onboarding screens, patient-account shell.
- Abanob: public page layout + calendar shell (mock slots).
- Andrew: dashboard shell + settings screens.

**Day 2**
- Mena: availability engine, atomic booking, confirmation email, reminder job, review.
- Joliano: signup wired to DB, onboarding wired, publish flow, optional patient account.
- Abanob: wire booking, confirmation, manage page.
- Andrew: walk-ins, block slot, settings (profile/service/locations/hours).

**Day 3**
- Mena: AI panel, E2E suite, integration fixes, wildcard domain deploy, demo script.
- Joliano: patient-account polish, mobile.
- Abanob: booking polish + conflict state.
- Andrew: settings (staff/doctors), mobile.

## Rules

1. One issue → one branch → one PR.
2. PR ≤ 400 lines.
3. No edits to another person's folder without an issue + comment.
4. Shared UI is Mena's; request changes via issue.
5. Daily sync note in `docs/scrum/` — done / next / blockers.
6. Mena reviews Joliano, Abanob, and Andrew; members review each other's second PR.
7. Done = merged, CI green, tested, works on the deployed URL, issue closed, board updated.
