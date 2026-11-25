---
title: "Once UI Foundation (Issue #1)"
description: "Install the ClinicBook basis: Next.js 15.5 App Router, Once UI 3.1.1, English-only UI, quality gates, Supabase client basis, CI and Vercel."
status: in-progress
priority: P1
effort: "5h"
issue: 1
branch: chore/scaffold
tags: [infra, frontend, docs]
blockedBy: []
blocks: []
created: 2026-11-25
---

# Once UI Foundation (Issue #1)

## Overview

Replace the docs-only repo with a runnable **Next.js 15.5 + Once UI 3.1.1** foundation, English-only, with lint/typecheck/test/build gates, a lazy Supabase client basis, and a rewritten CI workflow. No product features; everything the four members need to branch and build on top.

## Goals

| # | Goal | Priority |
|---|------|----------|
| 1 | Runnable Next.js app on `main` with the existing docs intact | P0 |
| 2 | Once UI providers, tokens, fonts and theme wired | P0 |
| 3 | Lint, typecheck, unit test and build green locally and in CI | P0 |
| 4 | Env handling + Supabase browser/server/admin clients (no schema) | P1 |
| 5 | Team can `git pull`, `npm ci`, `npm run dev` and start features | P0 |

## Non-goals (this plan)

- No tables, migrations or RLS (issue #2).
- No auth, subdomains, booking, availability, email, AI or dashboards.
- No Arabic or RTL — English only in Phase 1; Arabic + RTL is Phase 2.
- No Tailwind and no shadcn/ui. Once UI is the only UI system.
- No Playwright in CI (config + local smoke only; E2E suite is issue #19).

## Locked technical decisions

| Decision | Choice | Reason |
|---|---|---|
| Framework | Next.js **15.5** App Router, `src/`, `@/*` alias | Matches locked stack; Once UI peer requires `next >=15.5` |
| UI system | `@once-ui-system/core` **3.1.1** | User choice; MIT; agent-first docs; precompiled CSS modules |
| Styling | Once UI props and tokens only | No Tailwind/shadcn in the basis |
| Language | English only, `lang="en" dir="ltr"` | User decision for Phase 1 |
| Fonts | Geist (heading/body/label) + Geist Mono (code) | Latin-only, ships with Next |
| Theme | `theme:"system"`, `brand:"blue"`, `accent:"indigo"`, `neutral:"gray"`, `solid:"contrast"`, `border:"playful"`, `surface:"filled"`, `density:"normal"` | Once UI defaults until the brand palette arrives |
| Tests | Vitest + jsdom + Testing Library; Playwright local only | CI must stay fast |
| Node | 22 LTS (`.nvmrc`, `engines`) | Stable with Next 15.5 and Once UI |
| Branch | `chore/scaffold` → PR `Closes #1` | Branch protection on `main` |

## Phases

| # | Phase | Status |
|---|-------|--------|
| 1 | [Preflight & Branch](./phase-01-start.md) | Pending |
| 2 | [Scaffold Next.js](./phase-02-scaffold.md) | Pending |
| 3 | [Once UI Setup](./phase-03-once-ui-setup.md) | Pending |
| 4 | [Tooling & Tests](./phase-04-tooling-and-tests.md) | Pending |
| 5 | [Env, Data Basis, CI & Verify](./phase-05-env-ci-and-verify.md) | Pending |

## Package inventory

**Runtime**

| Package | Version | Why |
|---|---|---|
| `next` | `15.5.x` | Framework |
| `react`, `react-dom` | `19.x` | Required by Once UI |
| `@once-ui-system/core` | `3.1.1` | Design system + components |
| `@supabase/supabase-js` | latest | DB/Auth client |
| `@supabase/ssr` | latest | Cookie-based server client |
| `zod` | latest | Env validation |
| `clsx` | `^2` | `cn()` helper (explicit, not transitive) |

**Dev**

| Package | Why |
|---|---|
| `typescript`, `@types/*` | TS strict |
| `eslint`, `eslint-config-next`, `eslint-config-prettier` | Lint |
| `prettier` | Format |
| `vitest`, `@vitejs/plugin-react`, `jsdom` | Unit tests |
| `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` | Component tests |
| `@playwright/test` | Local E2E smoke |

## Success criteria

- [ ] `npm ci && npm run lint && npm run typecheck && npm test && npm run build` passes from a fresh clone.
- [ ] `npm run dev` renders an English Once UI page with a working light/dark switch and no FOUC.
- [ ] No `tailwindcss`, `shadcn`, or `components.json` anywhere in the repo.
- [ ] CI is green on the PR and on `main`; Vercel builds the app.
- [ ] `AGENTS.md`, `README.md`, `docs/PROJECT.md`, specs and member briefs say Once UI + English-only.
- [ ] A member can follow `AGENTS.md` §4 and reach a running dev server in under 5 minutes.

## Status (2026-11-25)

Phases 1–4 and the code part of Phase 5 are merged on `main` (`071d2d3`). CI is green on the PR and on `main`; `npm ci`, lint, typecheck, unit tests, build and the Playwright smoke all pass locally.

**One item remains: deployment.** `vercel --prod` failed with `400: this team has reached the 200 project Hobby limit`. The code is deploy-ready; Mena must delete an unused Vercel project (or provide an existing project name), then run `vercel --prod`.

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Once UI 3.x API drift (`ThemeInit`, `/next` adapter) | Follow 3.1.1 docs; build after each wiring step |
| `create-next-app` still injects Tailwind | Use `--no-tailwind`; if rejected, uninstall and delete config in Phase 2 step 5 |
| No RTL support in Once UI | Accepted: English-only Phase 1; RTL is a Phase 2 decision |
| Branch protection blocks direct merge | PR + review; Mena may use admin bypass with a note |
| Font variables not applied | Set all four `.variable` classes on `<html>`; verify computed `--font-heading` |
| Build fails without Supabase keys | Env validation is lazy (functions), never at import time |

## Open questions

- Brand hex / palette: Mena to provide; until then `brand:"blue"`.
- Vercel project import + domain: Mena (after CI green).
- Supabase project URL/keys: Mena (stored in `.env.local`, never committed).
