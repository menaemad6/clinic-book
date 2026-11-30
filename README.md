# ClinicBook (working name)

Multi-tenant doctor booking. Every doctor gets a public page on their own subdomain; patients book directly; clinics manage from a dashboard.

> The final product name is TBD. "ClinicBook" is a placeholder.

## Stack

Next.js 15.5 · TypeScript · Once UI · Supabase (Postgres, Auth, RLS) · Vitest · Playwright · GitHub Actions · Vercel

## Design system

- [`DESIGN.md`](DESIGN.md) — tokens, type, status, anti-patterns.
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — CSS implementation guide.
- [`src/app/globals.css`](src/app/globals.css) — the tokens and utilities.

## Docs (read in order)

1. [`AGENTS.md`](AGENTS.md) — rules for every agent and developer
2. [`DESIGN.md`](DESIGN.md) — the design system every UI change follows
3. [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — how the CSS is wired
4. [`docs/PROJECT.md`](docs/PROJECT.md) — scope, architecture, data model, team
5. [`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md) — branches, commits, issues, PRs, board
6. [`docs/specs/`](docs/specs/) — feature specs
   - `01-landing-and-onboarding.md`
   - `02-public-page-and-booking.md`
   - `03-dashboard-and-reminders.md`
   - `04-ai-service-suggestion.md`
7. [`docs/members/`](docs/members/) — one brief per member

## Quick start

```bash
npm ci
cp .env.example .env.local
npm run dev
```

## Verify before a PR

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Email and reminders

The confirmation/reminder code is merged. Production Resend/domain configuration is **Phase 2**. When configured, set `RESEND_API_KEY` and `EMAIL_FROM`; the `Reminder job` workflow calls `GET /api/cron/reminders` hourly when `APP_URL` and `CRON_SECRET` exist.

## Status

Phase 1 MVP is implemented and deployed.

- Live: https://www.klinic.website
- Tenant page: https://dr-ahmed.klinic.website
- Landing, signup, onboarding, public page, booking/manage, dashboard and settings are live
- Availability, atomic booking, AI suggestion and email code are merged
- Design system: `DESIGN.md` + `docs/DESIGN_SYSTEM.md` + `src/app/globals.css`

## Deferred to Phase 2

- Production Resend/domain email configuration
- Full E2E suite for signup → publish → booking → dashboard
- Automated GitHub Actions deployment
- UML, use-case, sequence and class diagrams
- Full SRS and PDPL consent flow
- Arabic/RTL, WhatsApp/SMS, payments, reviews, waitlist, analytics, custom domains
