# ClinicBook (working name)

Multi-tenant doctor booking. Every doctor gets a public page on their own subdomain; patients book directly; clinics manage from a dashboard.

> The final product name is TBD. "ClinicBook" is a placeholder.

## Stack

Next.js 15.5 · TypeScript · Once UI · Supabase (Postgres, Auth, RLS) · Vitest · Playwright · GitHub Actions · Vercel

## Docs (read in order)

1. [`AGENTS.md`](AGENTS.md) — rules for every agent and developer
2. [`docs/PROJECT.md`](docs/PROJECT.md) — scope, architecture, data model, team
3. [`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md) — branches, commits, issues, PRs, board
4. [`docs/specs/`](docs/specs/) — feature specs
   - `01-landing-and-onboarding.md`
   - `02-public-page-and-booking.md`
   - `03-dashboard-and-reminders.md`
   - `04-ai-service-suggestion.md`
5. [`docs/members/`](docs/members/) — one brief per member
   - `LEADER.md`
   - `JOLIANO-RAAFTA.md`
   - `ABANOB-REDA.md`
   - `ANDREW-NAGY.md`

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

## Status

Repo initialized · specs complete · GitHub issues, labels, and milestones created. UI: Once UI, English-only Phase 1. Foundation plan: `plans/261125-1954-once-ui-foundation/plan.md`. Deployed: https://clinic-book-mdx363lrg-mena-44af.vercel.app
