---
phase: 3
title: "API contracts (stubs → real)"
status: pending
priority: P0
effort: "2h"
dependencies: [2]
owner: "Mena (Leader)"
issues: ["#6"]
branch: "feat/api-contracts"
---

# Phase 3: API contracts (stubs → real)

## Goal

Publish the five API routes as typed, validated handlers that return the exact shapes in
`AGENTS.md` §11. Ship them as working stubs first so Joliano, Abanob and Andrew can build UI
in parallel; fill the logic in Phases 5 and 10.

## Contracts (do not change shape)

```http
GET  /api/availability?doctorId=&date=        → { slots: [{ startAt, endAt, locationId }] }
POST /api/bookings                            → { booking: { id, startAt, endAt, status, locationId }, manageToken }
POST /api/bookings/[token]/reschedule         → { booking }
POST /api/bookings/[token]/cancel             → { booking }
POST /api/ai/suggest                          → { doctorId, urgency, reason }
```

## Files to Create / Modify

- Create: `src/server/api/availability/route.ts`
- Create: `src/server/api/bookings/route.ts`
- Create: `src/server/api/bookings/[token]/reschedule/route.ts`
- Create: `src/server/api/bookings/[token]/cancel/route.ts`
- Create: `src/server/api/ai/suggest/route.ts`
- Create: `src/server/api/schemas.ts` — Zod request/response schemas (single source)
- Create: `src/features/booking/core/types.ts` — shared `Slot`, `BookingDTO` types
- Create: `src/server/api/respond.ts` — consistent `ok()` / `fail()` JSON helpers
- Create: `tests/unit/api/schemas.test.ts`

## Tasks & Steps

1. Define Zod schemas for every request and response in `schemas.ts`.
2. Implement `ok()`/`fail()` with HTTP codes: 400 validation, 404 not found, 409 conflict,
   429 rate-limit, 500 generic (never leak internals).
3. Stub each route:
   - `availability` → validate query, return `{ slots: [] }`.
   - `bookings` → validate body, return a fake booking + token (clearly TODO Phase 5).
   - `reschedule`/`cancel` → echo a plausible booking.
   - `ai/suggest` → return `{ doctorId: null, urgency: "routine", reason: "..." }`.
4. Add `export const runtime = "nodejs"` where the Supabase server client is used.
5. Add a tiny in-memory rate limiter helper (per IP) for `bookings` and `ai` (MVP: fixed
   window map; no dependency).
6. Write unit tests that the schemas reject missing/invalid fields and accept the documented
   examples.
7. Post the contract confirmation on issue #6 and tell the three members the stubs are live.

## MVP cut

Stubs may return empty/fake data but **must** validate input and match the response shapes
exactly. No auth on public booking routes by design; dashboard/settings reads use Supabase
server client directly (not part of these five routes).

## Acceptance criteria

- [ ] All five routes exist and respond with the documented JSON shapes.
- [ ] Invalid input returns `400` with field-level messages.
- [ ] `ai/suggest` stub never reads a client-sent key and returns the safe default.
- [ ] Shared types are imported by members, not re-declared.
- [ ] `npm test` covers schema accept/reject cases.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
# smoke (dev server running):
curl "http://localhost:3000/api/availability?doctorId=x&date=2026-11-26"
```
