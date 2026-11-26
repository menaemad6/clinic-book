---
phase: 1
title: "Land foundation + theming"
status: in-progress
priority: P0
effort: "2h"
dependencies: []
owner: "Mena (Leader)"
issues: ["#1 (done)", "Spec 05"]
branch: "feat/tenant-theming"
---

# Phase 1: Land foundation + theming

## Goal

Get the already-built foundation (#1) and multi-tenant theming work (Spec 05, working tree
on `feat/tenant-theming`) committed, green, reviewed, and merged to `main` so every other
phase branches from a stable base.

## Why this is first

The theming layer owns `src/features/theme/**`, `src/features/tenant-page/**`,
`src/app/layout.tsx`, `src/middleware.ts` and the Supabase `tenant_pages` migration. Every
later phase imports these contracts. Merging them now prevents divergent copies.

## Files (already present on the branch)

- `DESIGN.md`, `docs/DESIGN_SYSTEM.md`, `docs/specs/05-multi-tenant-theming-and-templates.md`
- `src/features/theme/**` — types, fonts, presets, resolve, contrast, pickers, guard
- `src/features/tenant-page/core/**` — types, schema, queries, request-theme, actions, upload, cache
- `src/features/tenant-page/{sections,templates}/**` — Classic/Editorial/Warm
- `src/app/layout.tsx`, `src/app/providers.tsx`, `src/app/design/**`, `src/app/s/[slug]/**`
- `src/middleware.ts`, `src/resources/{theme,fonts,once-ui.config}.ts`
- `supabase/migrations/20261126000100_tenant_pages.sql`, `..._tenant_assets_storage.sql`
- `tests/unit/{theme,tenant-page}/**`, `tests/e2e/design.spec.ts`

## Tasks & Steps

1. Run the full gate on the branch:
   ```bash
   npm run lint && npm run typecheck && npm test && npm run build
   ```
2. Remove throwaway artefacts before staging: `tests/e2e/shots.tmp.spec.ts`, `test-results/`,
   screenshot `.tmp` outputs, and the stale `.next/` (its generated `validator.ts` points at
   deleted pages and breaks `typecheck`; delete `.next` then re-run).
3. Commit in small Conventional Commits (docs, theme, db, page, routing) rather than one
   giant commit.
4. Push and open PR `Closes #1` (theming is a supporting change) — or a dedicated
   `feat(theme): multi-tenant theming` PR referencing Spec 05.
5. Self-review against Spec 05 §16 acceptance list; fix only blockers.
6. Merge (squash) so `main` is green. Update `docs/scrum/2026-11-25.md` → done/next.

## MVP cut

If theme resolution is not fully green, merge what passes and keep the default
`porcelain` + `classic` path working. Do **not** block Phase 2 on the 24-combination QA
matrix — that is Phase 11 polish.

## Acceptance criteria

- [ ] `main` builds and all unit tests pass after merge.
- [ ] `/` and `/design` render the base (Porcelain) theme.
- [ ] `tenant_pages` migration + storage migration are committed and documented.
- [ ] No `.tmp` test files or `test-results/` committed.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
git log --oneline -5            # foundation + theming visible on main
```
