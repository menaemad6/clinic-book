---
phase: 4
title: "Host routing"
status: pending
priority: P0
effort: "2h"
dependencies: [1, 3]
owner: "Mena (Leader)"
issues: ["#3"]
branch: "feat/subdomain-middleware"
---

# Phase 4: Host routing

## Goal

Map the request host to a tenant in exactly one place, so `<slug>.<domain>` renders that
tenant's public page and platform hosts render the product. MVP uses the base theme only.

## Files to Create / Modify

- Create/Modify: `src/middleware.ts` — host parsing only (no DB here)
- Create: `src/features/tenant/current.ts` — `getTenantSlugFromHeaders()` helper
- Create: `src/app/s/[slug]/page.tsx` — public page route (Abanob fills the body in Phase 8)
- Modify: `src/app/layout.tsx` only if the tenant slug must be exposed on `<html>`
- Create: `tests/unit/middleware/host.test.ts`

## Tasks & Steps

1. **Middleware contract:**
   - Reserved platform hosts: `www`, `app`, `admin`, `api`, `localhost`, bare domain → no rewrite.
   - Tenant host `<slug>.<domain>` → set request header `x-tenant-slug`, rewrite to
     `/s/<slug><pathname>`.
   - Skip `/_next`, `/api`, static files, `favicon.ico`.
   - Strip ports; support `*.localhost` for local dev.
2. Expose `getTenantSlugFromHeaders()` so server components read the header, never the raw host.
3. Unknown slug → `notFound()`; inactive tenant → 404 on public routes.
4. **Local dev:** `tenant-a.localhost:3000` works out of the box on most systems; if not,
   support `?tenant=<slug>` behind a dev-only guard.
5. Test host parsing (platform vs tenant vs reserved vs port).

## MVP cut

No presets, no `ThemeInit`, no `TenantStyleGuard`. Every tenant renders the base design
system. Production wildcard domain is a Phase 11 deploy task.

## Acceptance criteria

- [ ] `<slug>.<domain>` rewrites to `/s/<slug>/…` and sets `x-tenant-slug`.
- [ ] Platform hosts never see tenant routes.
- [ ] Unknown/inactive slug → 404.
- [ ] Host parsing exists only in `src/middleware.ts`.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
# dev: http://tenant-a.localhost:3000 → /s/tenant-a
```
