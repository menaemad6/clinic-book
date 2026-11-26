---
phase: 6
title: "Landing page"
status: pending
priority: P0
effort: "3h"
dependencies: [1]
owner: "Mena (Leader)"
issues: ["#7"]
branch: "feat/landing-page"
---

# Phase 6: Landing page

## Goal

Ship the English marketing page at `/` that explains the product and drives to "Create your
page" (signup). It consumes the base (Porcelain) design system — it is not tenant-themed.

## Files to Create / Modify

- Modify/Replace: `src/app/page.tsx` (or create `src/app/(marketing)/page.tsx` + layout)
- Create: `src/features/marketing/components/{Header,Hero,HowItWorks,Features,Faq,Footer}.tsx`
- Create: `src/features/marketing/content.ts` — copy as data (headline, steps, FAQs)
- Reuse: `src/components/ui/{SurfaceCard,PageHeader}.tsx`, Once UI `Column/Row/Grid/Button`
- Modify: `src/app/globals.css` only if a base token is missing (no ad-hoc colours)

## Sections (Spec 01)

1. **Header** — logo placeholder, links: How it works, Features, Login, CTA "Create your page".
2. **Hero** — headline, one-line promise, primary CTA, product image placeholder.
3. **How it works** — 3 steps: sign up → set your hours → share your link.
4. **Features** — own page, online booking, reminders, dashboard.
5. **FAQ** — 4–5 real Q&As.
6. **Footer** — links (Privacy/Contact placeholders or omitted if not built).

## Rules

- English only, `dir="ltr"`. Mobile-first at 360px. One primary CTA per screen.
- No pricing section, no fake testimonials, no fake numbers.
- Use preset tokens only; no hardcoded hex/radius/font beyond the base theme.

## Tasks & Steps

1. Write `content.ts` with all copy (keeps JSX clean and reviewable).
2. Build the six sections as small components; compose in `page.tsx`.
3. Wire CTAs → `/signup` and `/login`.
4. Add `generateMetadata()` (title, description, OG basic).
5. Check at 360px, 768px, 1440px; keyboard focus visible; reduced-motion respected.
6. Optional: one Playwright snapshot in Phase 11.

## MVP cut

Product screenshot = a styled placeholder (or the `/design` styleguide capture). No
animations, no A/B copy. A clean static page is enough.

## Acceptance criteria

- [ ] All six sections present with real English copy.
- [ ] Primary CTA links to `/signup`; header has Login + CTA.
- [ ] Renders at 360px with no horizontal scroll.
- [ ] Uses base Porcelain theme; no tenant theme leakage.
- [ ] No fake testimonials/numbers, no pricing.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run dev   # open http://localhost:3000 and resize to 360px
```
