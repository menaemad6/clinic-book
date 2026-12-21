# Sprint Cycles — Klinic

**Project:** Klinic — Multi-tenant doctor booking platform  
**Deliverable:** Sprint cycles, backlog breakdown and Scrum process  
**Version:** 1.0 — 20 December 2026

## 1. Delivery model

Klinic used short, time-boxed Scrum sprints aligned to the course milestones. Phase 1 was a rapid 3-day build (kick-off 25 November 2026, final Phase 1 polish 30 November 2026); Phase 2 is a final-delivery sprint running 20–22 December 2026.

- **Product Owner / Scrum Master / Tech Lead:** Mena Emad (Leaders also reviewed and merged all PRs).
- **Development team:** Joliano Raafta (account & onboarding), Abanob Reda (patient side), Andrew Nagy (clinic side).
- **Artifacts:** GitHub Issues = product backlog; GitHub Project board (`Backlog → Todo → In Progress → In Review → Done`); `docs/scrum/YYYY-MM-DD.md` = daily scrum notes; `main` + live URL = potentially shippable increment.
- **Ceremonies:** Sprint Planning (start of each sprint), daily asynchronous scrum notes / check-ins, Sprint Review on the deployed demo, and Retrospective captured in the next planning meeting.
- **Definition of Done:** issue acceptance criteria met, tests added/updated, `lint + typecheck + test + build` green, PR reviewed and squash-merged, verified on deployed URL, issue closed and board updated, scrum note recorded. Phase 2 branches are **not deleted** after merge (grading history requirement).

## 2. Sprint overview

| Sprint | Dates | Goal | Milestone / Exit criteria | Outcome |
|---|---|---|---|---|
| **Sprint 0 — Inception & Research** | 25 Nov 2026 | Research the problem, choose the product and scope, define architecture, set up Scrum/GitHub workflow | M0: repo, docs, board, issue templates, CI skeleton | Completed — Klinic chosen; 20 initial issues, specs, roles, labels, milestones, board, CI green, branch protection |
| **Sprint 1 — Foundation & Onboarding** | 25–26 Nov 2026 | Build the foundation and let a doctor sign up, configure a page with locations/hours | M1: doctor can sign up, create a page with locations, see hours | Completed — scaffold, design system, DB schema + RLS + seed, API contracts, subdomain routing, signup, onboarding wizard + publish, settings, initial dashboard |
| **Sprint 2 — Booking & Clinic Operations** | 26–28 Nov 2026 | Let patients book/manage appointments and clinics run the day | M2: patient can book, reschedule, cancel; dashboard works | Completed — availability engine, atomic booking + concurrency guard, public doctor page, slot picker/booking form, manage page, day calendar, walk-ins, block slot, settings staff/doctors |
| **Sprint 3 — Launch, AI & Reminders** | 28–30 Nov 2026 | Ship the full Phase 1 demo: emails, AI suggestion, landing, brand polish, deployment | M3: reminder + AI + deployed; demo rehearsed | Completed — confirmation/reminder engine (#45), AI suggest (#48/#54), landing page (#47/#59), brand + UI refresh (#57–#61), live deploy, final Phase 1 reviewed with full mark |
| **Sprint 4 — Phase 2 Final Delivery** | 20–22 Dec 2026 | Deliver the final-lab scope: working AI chatbot, live email, simple analytics, calendar adds, docs/UML/SRS/PDPL, full test suite/CI | Final lab demo & deliverable folder: **22 Dec 2026** | In progress / planned (see backlog below) |

## 3. Sprint details

### Sprint 0 — Inception & Research (25 November 2026)

**Sprint Goal:** Agree on the problem, product scope, architecture, and team process before writing feature code.

- **Research & decisions:** private clinics in Egypt rely on phone/WhatsApp booking; pain points are double-booking, no-shows, and heavy clinic-management suites. Opportunity: a lightweight multi-tenant booking page per doctor/clinic with a simple dashboard.
- **Selected scope:** Phase 1 demo features (landing, signup/onboarding, public page with multiple locations, availability, atomic booking, optional patient account, manage link, dashboard, settings, email reminder, one AI feature, English-only).
- **Deferred:** Arabic/RTL, WhatsApp/SMS, payments, reviews, waitlist, custom domains, advanced analytics.
- **Selected stack:** Next.js 15.5 App Router + TypeScript strict + Once UI + Supabase (Postgres/Auth/RLS) + Resend + Vercel + Vitest/Playwright + GitHub Actions.
- **Delivered:** repo initialized (25 Nov, first commit 21:05 EET), specs (`docs/specs/01–04`), member briefs, architecture diagram, 20 initial issues, labels/milestones, project board, issue/PR templates, CI skeleton with branch protection, scrum note `docs/scrum/2026-11-25.md`.
- **Retrospective note:** parallel work needed clear file ownership and contract-first API stubs so members were never blocked.

### Sprint 1 — Foundation & Onboarding (25–26 November 2026)

**Sprint Goal:** A doctor can sign up, complete onboarding with at least one location and hours, and publish a page.

- **Backlog / key issues:** #1 scaffold (Next.js 15.5, CI, Vercel), #2 DB schema + RLS policies + seed, #6 publish 5 API contracts (stubs), #25/#26 CSS-only design system, #3 subdomain middleware (#46), #8 signup with slug validation (#35), #9 five-step onboarding wizard + publish (#37), #18 optional patient account (#36), #10 settings profile/service/locations/hours (#33), #11 staff + doctors (#34), #14 initial dashboard calendar (#31), #15 walk-ins/block slot (#32).
- **Delivered increment:** working Next.js app with Supabase migrations + RLS, API contract stubs, signup/onboarding/publish, settings and initial dashboard screens, design tokens and Once UI foundation.
- **Review:** all member PRs reviewed by Mena; small PRs (<400 lines) with Conventional Commits.

### Sprint 2 — Booking & Clinic Operations (26–28 November 2026)

**Sprint Goal:** A patient can open a doctor page, see real slots, book without double-booking, and reschedule/cancel; clinic staff can run the day from the dashboard.

- **Backlog / key issues:** #4 availability engine + unit tests (#43), #5 atomic booking + concurrency test (#44), #20 public doctor page (#38), #12 slot picker + booking form (#39), #13 manage/reschedule/cancel page (#40), #42 fix API route handlers in `src/app/api`, #46 subdomain middleware routing (#3), #14/#15 dashboard day view, walk-ins and block slot, #10/#11 settings complete.
- **Delivered increment:** deterministic slot generation (duration + 5-min buffer + time off + bookings + Cairo time), DB-level double-booking prevention (partial unique index + GiST exclusion constraint), public page → booking form → confirmation → manage flow, clinic day calendar with date switcher, location filter, walk-ins, blocked slots, RLS-scoped dashboard/settings.
- **Encountered issue:** initial "core" PR #41 was too large and not issue-scoped; split into reviewable PRs #42–#48. Lesson: keep one issue → one small PR.
- **Scrum note:** `docs/scrum/2026-11-29.md`.

### Sprint 3 — Launch, AI & Reminders (28–30 November 2026)

**Sprint Goal:** Complete the Phase 1 demo on a live deployment: reminders, AI suggestion, landing page, brand/UI polish, and documented Phase 1 status.

- **Backlog / key issues:** #16 confirmation email + 24h reminder job (#45), #17 AI symptom → doctor suggestion with emergency escalation (#48, mounted #54), #7 landing page (#47, rebuilt #59), #3 subdomain routing, #51 CI on every branch (#52), #53 Vercel region fix, #57–#62 brand/design + auth/public/dashboard/onboarding UI refresh and final Phase 1 status docs (#63–#68), #55 Phase 1 status + Phase 2 deferrals, #56/#49 scrum notes.
- **Delivered increment:** deployed Klinic site at `klinic.website` with tenant subdomains (e.g. `dr-ahmed.klinic.website`), live landing/auth/public/booking/manage/dashboard/settings/onboarding flows, email templates + cron endpoint (code-complete, live delivery deferred), AI suggestion endpoint + panel, refreshed Klinic brand and responsive UI, CI green on all PRs.
- **Phase 1 outcome:** full mark on the Phase 1 discussion; 29 Phase 1 issues closed.
- **Retrospective findings (carried into Phase 2):** Resend/domain config and full E2E were not finished before delivery; AI provider key was not configured (old AI suggestion panel was weak); production environment and CI secrets needed completion; branch-retention rule discovered for grading; tests contained a date time-bomb (`2026-12-10`) that turned red after Nov 30.

### Sprint 4 — Phase 2 Final Delivery (20–22 December 2026)

**Sprint Goal:** Convert Phase 1 into a complete final-lab deliverable: working premium AI clinic Q&A chatbot, live Resend email delivery, simple analytics + CSV, calendar invite, SRS/UML/PDPL/docs, reliable tests in CI, verified deployed app — delivered 22 December 2026.

**Sprint planning meeting:** 20 December 2026 (see `04-scrum-meetings/2026-12-20-phase2-review-scrum-minutes.docx`).

**Selected backlog (Phase 2 milestone, due 22 Dec 2026):**

| Issue | Owner | Priority | Sprint task | Branch |
|---|---|---|---|---|
| #72 | Mena Emad | P0 | Premium Groq clinic Q&A floating chatbot (typing animation, grounded answers, safety/emergency, fallback, tests, spec/AGENTS update) | `feat/ai-chatbot` |
| #19 | Mena Emad | P0 | Fix red booking-form unit tests + full Playwright E2E demo path wired into CI | `test/e2e-suite` |
| #16 | Joliano Raafta | P0 | Make confirmation + 24h reminder emails deliver live via verified Resend domain; verify once-only delivery and links | `feat/email-live` |
| #69 | Joliano Raafta | P1 | `/privacy` page, `docs/PDPL.md`, update README/AGENTS/PROJECT/GIT_WORKFLOW, add scrum notes 20–22 Dec | `docs/pdpl-privacy` |
| #71 | Abanob Reda | P1 | Add-to-calendar `.ics` route + buttons on confirmation and manage pages | `feat/calendar-ics` |
| #70 | Andrew Nagy | P1 | Simple analytics dashboard (KPIs, cancellation rate, per-doctor/per-location load) + CSV export | `feat/dashboard-analytics` |
| #73 | Andrew Nagy | P0 | SRS + UML diagrams in Markdown/Mermaid (use case, class, sequence, state, ER, architecture) | `docs/srs-uml` |

**Explicitly excluded from Phase 2 sprint scope:** Arabic/RTL, WhatsApp/SMS reminders, payments/deposits, reviews/ratings, waitlist, custom domains, advanced BI. These were consciously deferred to protect quality and the 22 December deadline.

**Sprint mechanics agreed on 20 December:**
- All four members available full days on 20–21 December; delivery 22 December.
- Mena reviews and squash-merges all PRs; **branches are never deleted** (repo `delete_branch_on_merge = false`).
- Env/keys: Resend domain verified; Groq key validated with model `openai/gpt-oss-120b`; secrets configured locally, Vercel (production/preview/development) and GitHub (names only, never committed).
- Every feature PR includes unit tests; final gate is lint + typecheck + unit + E2E + build in CI.

## 4. Product backlog summary (all phases)

| Phase | Milestone / status | Scope delivered or planned |
|---|---|---|
| Phase 1 | Closed / delivered (29 issues) | Landing, auth/signup/login, onboarding/publish, public page, availability, atomic booking, manage/reschedule/cancel, optional patient account, dashboard, settings, reminders code, AI suggestion, deployment, brand/UI refresh |
| Phase 2 | Open (7 issues, due 22 Dec 2026) | AI clinic Q&A chatbot (#72), live email (#16), simple analytics + CSV (#70), `.ics` (#71), PDPL/privacy page + docs/scrum notes (#69), SRS + UML (#73), tests/E2E in CI (#19) |

## 5. Sprint review and retrospective cadence

| Ceremony | When | Inputs | Outputs |
|---|---|---|---|
| Sprint Planning | Start of sprint (25 Nov; 20 Dec) | Product backlog, previous retrospective, capacities | Sprint goal, selected issues with owners/priorities/branches, task board |
| Daily Scrum (async note) | Each working day | Board, blockers | `docs/scrum/YYYY-MM-DD.md` with Done / Next / Blockers |
| Sprint Review | End of sprint / milestone (30 Nov; 22 Dec) | Deployed increment | Acceptance against milestone exit criteria; stakeholder feedback; full mark |
| Retrospective | With next planning or review | What worked / what hurt / actions | Concrete improvements carried forward (e.g., contract-first stubs; smaller PRs; keep branches; no date-dependent tests) |

## 6. Risks and mitigations for Sprint 4

| Risk | Impact | Mitigation |
|---|---|---|
| Two-day delivery window | Incomplete features | Narrow scope to 7 issues; skip non-selected features; prioritize P0 (#72, #19, #16, #73) first |
| Groq / Resend provider failures | Broken demo | Server-side fallback for AI; email failure retries once and never breaks booking; keys validated before sprint |
| Time-bomb tests / flaky E2E | Red CI | Fix hardcoded dates, dynamic fixtures, CI E2E job with seeded Supabase |
| Cross-folder edits (AI widget on public page; `.ics` with booking UI) | Merge conflicts | Minimal mount edits, coordinate issues/branches, Mena reviews all PRs |
| Instructor grading rules (branches kept, docs) | Lost marks | `delete_branch_on_merge = false`; never delete Phase 2 branches; SRS/UML/PDPL/privacy page in deliverables and issues |
