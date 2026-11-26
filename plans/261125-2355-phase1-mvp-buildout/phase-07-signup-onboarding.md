---
phase: 7
title: "Signup + onboarding + patient account"
status: pending
priority: P0
effort: "6h"
dependencies: [2, 3]
owner: "Joliano Raafta"
issues: ["#8", "#9", "#18"]
branch: "feat/signup"
---

# Phase 7: Signup + onboarding + patient account

## Goal

Let a visitor create a tenant in one form, configure a page in a 5-step wizard that survives a
refresh, publish it to `<slug>.<domain>`, and (optionally) create a patient account that lists
their bookings. Build against the Phase 3 API/data contracts; do not invent new APIs.

## Files to Create / Modify

- Create: `src/app/(auth)/signup/page.tsx`, `.../login/page.tsx`
- Create: `src/app/onboarding/page.tsx` (+ step components)
- Create: `src/app/(auth)/bookings/page.tsx` — optional patient "my bookings"
- Create: `src/features/auth/**` — `signup.ts`, `slug.ts`, `session.ts`, forms
- Create: `src/features/tenant/**` — onboarding store + step actions, publish check
- Modify: `src/features/tenant-page/core/*` only via its exported helpers (tenant row creation)
- Create: `tests/unit/auth/slug.test.ts`, `tests/unit/tenant/publish-readiness.test.ts`
- Create: `tests/e2e/onboarding.spec.ts` (can live here, run by Phase 11)

## Signup (#8)

Fields: full name (2–80), email (valid, unique), password (≥8), account type
(`doctor`|`clinic`), practice name (2–80), subdomain slug (3–30, `a-z0-9-`, no leading/trailing
`-`), terms checkbox.

- Reserved slugs blocked: `www, app, admin, api, dashboard, login, signup, mail, support, blog`.
- Live check against `tenants.slug` unique index; preview `your-slug.clinicbook.app`.
- On submit: create auth user → tenant (`status='pending'`) → owner `users` row → default
  `tenant_pages` row (preset `porcelain`, template `classic`) → redirect `/onboarding`.
- Duplicate email / slug / reserved → clear inline errors. Server re-checks (race → 409).

## Onboarding (#9)

Steps: (1) Profile — doctor name, specialty, short bio, photo upload; (2) Locations — **one or
more**, name/address/map/phone, one default; (3) Service — name + duration, 5-min buffer auto;
(4) Working hours — per weekday start/end or closed, tz Africa/Cairo; (5) Publish — review +
"Publish page" → `tenants.status='active'`.

- Progress persists server-side (tenant/doctor/location/service/hours rows) so refresh restores.
- Publish readiness check: name + specialty + ≥1 service + **≥1 location** + ≥1 working day.
- Publish blocked otherwise with a clear message; page then resolves at `<slug>.<domain>`.
- Add "Choose a look" as a light step using the shared `PresetPicker`/`TemplatePicker`
  (from `src/features/theme/**`) if the theming branch is merged; otherwise default look.

## Patient account (#18)

- Guest booking never requires an account.
- Optional: magic-link sign-in at `/login` → `/bookings` lists the patient's bookings across
  doctors (match by email/phone). Guest manage links keep working.
- Reschedule/cancel from the account calls the Phase 5 manage routes.

## MVP cut

If magic-link email is unreliable in the demo, gate patient account behind a flag and demo the
guest manage link. Onboarding must support **two locations** — that is a demo requirement.

## Acceptance criteria

- [ ] Visitor goes `/` → signup → onboarding → publish → live page without help.
- [ ] Duplicate email, duplicate slug, reserved slug → clear errors.
- [ ] Onboarding survives refresh; can add two locations.
- [ ] Publish blocked with zero locations or missing required fields.
- [ ] Published page resolves at `<slug>.<domain>`.
- [ ] Optional account shows the patient's bookings.
- [ ] English copy; 360px pass; tenant A cannot see tenant B data.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e -- onboarding
```
