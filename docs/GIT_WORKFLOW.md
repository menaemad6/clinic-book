# GIT_WORKFLOW.md

How we use Git, Issues, Pull Requests, the Project board, and Actions. **This is graded.**

## 1. Golden rules

1. `main` is protected. No direct pushes.
2. Every change starts from an issue.
3. Every change lands through a PR with CI green + one approval.
4. One issue → one branch → one PR. Keep them small.
5. Conventional Commits only.
6. Update the board the same day work moves.

## 2. Branching

Trunk-based with short-lived branches.

```
feat/<area>-<short-desc>     feat/booking-conflict-check
fix/<area>-<short-desc>      fix/slot-timezone
chore/<short-desc>           chore/ci-cache
docs/<short-desc>            docs/landing-spec
test/<short-desc>            test/availability-engine
```

Areas: `auth`, `tenant`, `page`, `booking`, `dashboard`, `reminders`, `ai`, `ui`, `infra`.

Branch from up-to-date `main`. Keep merged branches for grading history. Never delete or reuse a merged branch.

## 3. Commits

```
<type>(<scope>): <subject>
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `style`, `perf`.

Examples:

```
feat(booking): prevent double booking with unique constraint
fix(slots): apply buffer before closing time
test(availability): cover day-off and time-off cases
docs(spec): add landing onboarding flow
```

Rejected in review: `update`, `fix`, `final`, `done`, `.`.

## 4. Issues

Templates in `.github/ISSUE_TEMPLATE/`: feature, bug, task.

Every issue has:
- Title `[area] short description`
- One assignee
- Labels `area:*`, `type:*`, `priority:*`
- Milestone `Phase 1` or `Phase 2`
- Project board card

Board columns: `Backlog → Todo → In Progress → In Review → Done`.

Move the card when the state changes:
- **In Progress** when the branch is created.
- **In Review** when the PR opens.
- **Done** when merged and verified on the deployed URL.

## 5. Pull requests

Before opening:
- [ ] Branch up to date with `main`
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` pass
- [ ] Tests added/updated
- [ ] Spec updated if behavior changed

PR body:

```md
## What
## Why
Closes #12
## How to test
## Screenshots / recording (UI changes)
## Checklist
- [ ] CI green
- [ ] Tests added
- [ ] Spec updated
- [ ] Works on deployed URL
```

Review:
- One approval from another member.
- Reviewer checks correctness, tests, RLS, no secrets, no debug logs.
- Author resolves comments. No self-approval.
- Review within 24 hours.

Merge:
- **Squash and merge** only.
- Keep the branch for grading history.
- Squashed message follows Conventional Commits.

## 6. Definition of Done

- CI green (lint, typecheck, test, build)
- Reviewed and approved
- Squash-merged to `main`
- Verified on the live URL
- Issue closed, board → Done
- Spec/docs updated

## 7. CI/CD

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:
1. Install (cached, `npm ci`)
2. Lint
3. Typecheck
4. Unit tests
5. Build
6. Playwright E2E full demo path (`signup -> onboarding -> publish -> book -> reschedule -> cancel -> dashboard -> reminder links`) against the seeded Supabase project.

A PR cannot merge while CI is red.

`.github/workflows/cd.yml` runs on every push to `main` and via manual `workflow_dispatch`:
1. Pull the Vercel production environment (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` repository secrets)
2. Build production artifacts with Vercel CLI
3. Deploy prebuilt production artifacts to `klinic.website`
4. Verify the production root and seeded clinic subdomain respond successfully

`.github/workflows/reminders.yml` calls the protected reminder endpoint hourly. All workflow secret values live in GitHub Actions secrets — never in git.

## 8. Project board

Columns: `Backlog`, `Todo`, `In Progress`, `In Review`, `Done`.

Every card has assignee, priority (`P0` demo blocker, `P1` should have, `P2` nice), milestone, estimate (S/M/L).

If it is not on the board, it is not being done.

## 9. Milestones

| Milestone | Due | Contents |
|---|---|---|
| Phase 1 | 28 Nov | Demo, board, issues, PRs, Actions, branches, per-member commits |
| Phase 2 | Final lab | Tests, UML, SRS, CD, WhatsApp, payments, reviews |

## 10. Scrum notes

One short note per working day in `docs/scrum/YYYY-MM-DD.md`:

```md
# 2025-11-26

## Done
- #7 landing page merged

## Next
- #4 availability engine
- #12 slot picker

## Blockers
- Subdomain routing on Vercel — @A investigating
```

## 11. Individual contribution

At the Phase 1 discussion each member shows:
- Their commits on `main` (`git log --author="<name>"`)
- Their issues (assigned + closed)
- Their PRs (authored + reviewed)
- One feature they can demo and explain

Each member owns a vertical slice (see `docs/PROJECT.md` §9) and opens their own PRs.

## 12. Marked down for

- Pushing to `main`
- One giant PR at the end
- Meaningless commits
- Copy-paste with no tests
- A stale or empty board
- A demo that only works on one laptop
- One member with 80% of the commits
