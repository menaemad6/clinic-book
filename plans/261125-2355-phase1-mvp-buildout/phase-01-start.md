---
phase: 1
title: "Foundation + design system"
status: completed
priority: P0
effort: "done"
dependencies: []
owner: "Mena (Leader)"
issues: ["#1"]
branch: "main (merged)"
---

# Phase 1: Foundation + design system

## Goal

Confirm the scaffold (#1) and the CSS-only base design system (#26) are on `main`. This phase
is **done**; it is listed only to document the starting point.

## What exists on `main`

- Next.js 15.5 + Once UI shell, TypeScript strict, ESLint/Prettier, Vitest + Playwright, CI.
- Lazy Supabase browser/server/admin clients (`src/lib/supabase/**`).
- `src/app/globals.css` + `DESIGN.md` + `docs/DESIGN_SYSTEM.md` base design system.
- This plan and the linked member briefs.

## Deferred

The earlier multi-tenant preset/template theming work was **never committed** and is
**deferred to Phase 2**. MVP public pages use the base design system with one fixed layout.
No preset registry, no per-tenant `ThemeInit`, no theme picker.

## Acceptance (met)

- [x] `main` passes lint, typecheck, unit tests and build.
- [x] Base design system + docs exist.
- [x] Members can branch from `main`.
