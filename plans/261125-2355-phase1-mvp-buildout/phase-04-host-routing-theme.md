---
phase: 4
title: "Host routing + theme resolution"
status: pending
priority: P0
effort: "3h"
dependencies: [1, 3]
owner: "Mena (Leader)"
issues: ["#3"]
branch: "feat/subdomain-middleware"
---

# Phase 4: Host routing + theme resolution

## Goal

Turn the host into a tenant and a theme in exactly one place. Platform hosts render the
product; `<slug>.<domain>` renders that tenant's public page with its preset, on first paint,
with no flash of the wrong theme.

## Files to Create / Modify

- Modify: `src/middleware.ts` — host parsing only (no DB here)
- Modify: `src/features/tenant-page/core/request-theme.ts` — `getRequestScope()` + `resolveRequestTheme()`
- Modify: `src/features/tenant-page/core/queries.ts` — cached `getTenantPageBySlug`
- Modify: `src/app/layout.tsx` — async root layout, `data-tenant`, `data-font-pair`, `<ThemeInit>`
- Modify: `src/app/providers.tsx` — accept resolved style
- Modify: `src/features/theme/TenantStyleGuard.tsx` — re-assert preset attributes
- Create: `tests/unit/tenant-page/request-theme.test.ts`
- Modify: `next.config.ts` — image `remotePatterns` for Supabase storage

## Tasks & Steps

1. **Middleware contract:**
   - Reserved platform hosts: `www`, `app`, `admin`, `api`, `localhost`, bare domain → no rewrite.
   - Tenant host `<slug>.<domain>` → set request header `x-tenant-slug`, rewrite to
     `/s/<slug><pathname>`.
   - Skip `/_next`, `/api`, static files, `favicon.ico`.
   - Strip ports; handle `*.localhost` for local dev.
2. **Resolver:**
   - `getRequestScope()` reads `x-tenant-slug` (NOT the raw host).
   - `resolveRequestTheme(scope)` → cached tenant page row → preset registry → template
     registry; unknown → `porcelain`/`classic`; inactive tenant → not public (404).
3. **Layout:** pass the same style object to `ThemeInit` and `Providers`; put font catalog
   classes on `<html>`; render `TenantStyleGuard` for tenant scope only.
4. **Metadata:** `generateMetadata()` reuses the resolver for title/description/favicon.
5. **Tests:** platform scope, tenant scope, unknown slug fallback, cache key includes revision.
6. **Manual:** `tenant-a.localhost:3000` vs `tenant-b.localhost:3000` render different CSS
   vars/fonts; initial HTML contains the scale style tag.

## MVP cut

If wildcard DNS is unavailable locally, support `?tenant=<slug>` behind a dev-only guard and
`*.localhost`; document the production wildcard as a deploy task in Phase 11. Fallback to
`porcelain`/`classic` is mandatory — never 500.

## Acceptance criteria

- [ ] Platform and tenant scopes are distinguishable from one header.
- [ ] Tenant public page uses its preset; dashboard/auth use the base theme.
- [ ] First HTML response contains `data-font-pair`, `data-tenant` and the scale style tag.
- [ ] Unknown slug → 404; inactive tenant → 404 on public routes.
- [ ] Host parsing exists only in `src/middleware.ts`.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
# with dev server:
# http://localhost:3000            → base theme
# http://tenant-a.localhost:3000   → tenant preset
```
