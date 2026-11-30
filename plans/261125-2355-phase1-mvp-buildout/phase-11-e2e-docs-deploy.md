---
phase: 11
title: "E2E + docs + deploy"
status: pending
priority: P0
effort: "4h"
dependencies: [7, 8, 9, 10]
owner: "Mena (Leader)"
issues: ["#19"]
branch: "test/e2e-suite"
---

# Phase 11: E2E + docs + deploy

## Goal

Prove the demo path end-to-end, wire it into a repeatable gate, update the docs so the plan is
the source of truth, and ship to a URL (or document the deploy blocker and demo locally).

## Files to Create / Modify

- Create/modify: `tests/e2e/{onboarding,booking,dashboard,ai,theme}.spec.ts`
- Modify: `tests/e2e/smoke.spec.ts` — public page + booking happy path
- Modify: `playwright.config.ts` — projects for 360px + desktop
- Modify: `.github/workflows/ci.yml` — optional E2E job (seeded DB, or keep local-only and document)
- Modify: `AGENTS.md` §2 current state + §11 contracts; `docs/PROJECT.md` §12 links; `README.md`
- Modify: `docs/scrum/<today>.md`
- Modify: `vercel.json` — cron for `/api/cron/reminders`, region `dxb1`

## E2E scenarios (the demo path)

1. Landing → signup → onboarding with **two locations** → publish → page loads at subdomain.
2. Public page: profile, both locations, hours, CTA.
3. Book a slot at location B → confirmation shows location B address.
4. Two contexts book the same slot → exactly one succeeds (conflict message).
5. Manage link in a private window → reschedule → old slot free → cancel.
6. Dashboard: booking visible; add walk-in; block a slot; blocked slot not bookable.
7. Settings: add a second location → appears on public page.
8. Reminder: force the window → one email/log → confirm + cancel links work.
9. AI: symptom → doctor suggestion + disclaimer; emergency → red escalation.
10. Theme: tenant A (Porcelain/Classic) vs tenant B (Clay/Warm) differ; dashboard stays base;
    no flash on first paint; unknown slug 404.

## Tasks & Steps

1. Make tests deterministic: seed known tenants/doctors/hours; use a fixed "now" via a test
   header or seeded clock for availability.
2. Write the scenarios above; tag slow ones; run at desktop + 360px.
3. Update CI: keep unit/build required; add E2E as a required job **only if** a seeded Supabase
   is available in CI, otherwise document "E2E runs locally + on the demo machine".
4. Update docs: current state, issue map, links to this plan from `PROJECT.md` and `TEAM.md`.
5. Deploy: `vercel --prod` with wildcard `*.klinic.website` (or the available domain); set env
   vars (`NEXT_PUBLIC_SUPABASE_URL`, anon key, service key, `RESEND_API_KEY`, `CRON_SECRET`,
   `OPENAI_API_KEY`/provider). If the Hobby project limit blocks deploy (see #23), record it in
   `docs/scrum` and demo on localhost with `*.localhost`.
6. Rehearse the 60s demo script from `plan.md`.

## MVP cut

E2E can run locally only if CI DB seeding is too costly; the guarantee is that the recorded demo
path passes on the deploy/demo machine. Axe/axe-core scans and the 24-combination screenshot
matrix are optional polish — run a manual pass on 4 representative combos.

## Acceptance criteria

- [ ] All 10 scenarios pass (or the 3 highest-risk: booking, dashboard, theme, are proven and the rest documented).
- [ ] CI green (lint, typecheck, unit, build).
- [ ] Deployed URL serves the landing page and a tenant subdomain (or blocker documented).
- [ ] Reminder cron configured and returns 200 with the secret.
- [ ] Docs + member briefs link to this plan.
- [ ] Demo script runs from a clean browser without a terminal.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e
vercel --prod
```
