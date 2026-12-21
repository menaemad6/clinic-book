# Klinic

Multi-tenant doctor booking. Every doctor gets a public page on their own subdomain; patients book directly; clinics manage from a dashboard.

> Klinic is the product name. The public site lives at `klinic.website`.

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
8. [`docs/SRS.md`](docs/SRS.md) — software requirements (Phase 1 + 2), NFRs, traceability
9. [`docs/UML.md`](docs/UML.md) — use case, ER, sequence, architecture and state diagrams (Mermaid)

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

## End-to-end tests

```bash
npm run test:e2e
```

Playwright covers the full demo path (signup, onboarding with two locations, publish, public booking, reschedule, cancel, dashboard, reminder links) and runs in CI on every push to `main` and every pull request. It uses the Supabase project from `.env.local` locally and the repository secrets in CI; test tenants and bookings are cleaned up automatically.

## CI/CD

- **CI** — `.github/workflows/ci.yml`: lint, typecheck, unit tests, build, and Playwright E2E on every PR and push to `main`.
- **CD** — `.github/workflows/cd.yml`: deploys production to Vercel on every push to `main` (or manual dispatch), then verifies `klinic.website` and the seeded clinic page.
- **Reminders** — `.github/workflows/reminders.yml`: hourly protected call to `/api/cron/reminders`.

CD requires the `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` repository secrets (configured in GitHub Actions; never committed).

## Email and reminders

Set `RESEND_API_KEY` and `EMAIL_FROM` to send confirmation and reminder emails. The reminder job is `GET /api/cron/reminders`; the `Reminder job` workflow calls it hourly when `APP_URL` and `CRON_SECRET` repository secrets exist.

## Phase 2

Klinic includes booking, clinic management, email reminders, analytics and AI clinic questions. The public privacy notice is at https://klinic.website/privacy. See [PDPL](docs/PDPL.md) for the data map and [project scope](docs/PROJECT.md).

Run unit tests with `npm test`. Run browser tests with `npm run test:e2e` after installing Playwright Chromium using `npx playwright install chromium`. CI runs the checks configured in .github/workflows.

Configure `GROQ_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, and `NEXT_PUBLIC_APP_URL` in the server environment. The reminder workflow needs `APP_URL` and `CRON_SECRET` repository secrets. Keep secrets out of git.

## Status

Repo initialized · specs complete · GitHub issues, labels, and milestones created. UI: Once UI, English-only Phase 1.

- Design system: `DESIGN.md` + `docs/DESIGN_SYSTEM.md` + `src/app/globals.css`

Live app: https://klinic.website
