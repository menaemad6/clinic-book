# Klinic — Final Deliverables

**Project:** Klinic — Multi-tenant doctor booking platform  
**Team:** Mena Emad (Leader), Joliano Raafta, Abanob Reda, Andrew Nagy  
**Submitted:** 20 December 2026  
**Target delivery:** 22 December 2026

This folder contains the software engineering deliverables requested for the final lab: UML diagrams, requirements, sprint cycles, and the two Scrum meeting minutes as Word documents.

## Contents

| File | Description |
|---|---|
| [`01-diagrams/use-case-diagram.md`](01-diagrams/use-case-diagram.md) | Use case diagram (Mermaid) + actors and use case catalogue (UC-01 to UC-23). |
| [`01-diagrams/class-diagram.md`](01-diagrams/class-diagram.md) | Domain class diagram (Mermaid): entities, enums, service layer, multiplicities, integrity notes. |
| [`01-diagrams/sequence-diagram.md`](01-diagrams/sequence-diagram.md) | Sequence diagrams: availability + booking/conflict + confirmation email, manage/reschedule/cancel, reminder cron job, AI clinic Q&A chatbot, `.ics` download. |
| [`01-diagrams/state-diagram.md`](01-diagrams/state-diagram.md) | State diagrams: booking lifecycle (`confirmed`/`cancelled`/`blocked`), reminder/email delivery, AI request handling. |
| [`02-requirements/requirements.md`](02-requirements/requirements.md) | Functional requirements (FR-*) and non-functional requirements (NFR-*) with priorities, status, acceptance criteria and verification. |
| [`03-sprints/sprint-cycles.md`](03-sprints/sprint-cycles.md) | Scrum process, definition of done, sprint cycles (Sprint 0 to Sprint 4 / Phase 2), backlog summary, ceremonies, risks. |
| [`04-scrum-meetings/2026-11-25-kickoff-scrum-minutes.docx`](04-scrum-meetings/2026-11-25-kickoff-scrum-minutes.docx) | Word minutes of the first meeting (project start, 25 Nov 2026): research, feature decisions, scope, stack, division of work, action items. |
| [`04-scrum-meetings/2026-12-20-phase2-review-scrum-minutes.docx`](04-scrum-meetings/2026-12-20-phase2-review-scrum-minutes.docx) | Word minutes of the second meeting (20 Dec 2026): Phase 1 review, problems/retrospective, Phase 2 scope and work division, action items. |

## Rendered diagram images

Ready-to-open PNG exports are in [`01-diagrams/rendered/`](01-diagrams/rendered/); matching `.svg` vector files are included for crisp zooming/printing.

| Diagram | PNG | SVG |
|---|---|---|
| Use case | `use-case-diagram.png` | `use-case-diagram.svg` |
| Class | `class-diagram.png` | `class-diagram.svg` |
| Sequence — booking + conflict + confirmation email | `sequence-booking.png` | `sequence-booking.svg` |
| Sequence — manage / reschedule / cancel | `sequence-manage.png` | `sequence-manage.svg` |
| Sequence — 24h reminder cron job | `sequence-reminders.png` | `sequence-reminders.svg` |
| Sequence — AI clinic Q&A chatbot | `sequence-ai-chat.png` | `sequence-ai-chat.svg` |
| Sequence — `.ics` calendar download | `sequence-ics.png` | `sequence-ics.svg` |
| State — booking lifecycle | `state-booking.png` | `state-booking.svg` |
| State — reminder/email delivery | `state-reminders.png` | `state-reminders.svg` |
| State — AI chat request handling | `state-ai-chat.png` | `state-ai-chat.svg` |

## Formats

- **Diagrams** are written in Mermaid Markdown so they render directly in GitHub, GitLab, VS Code, Obsidian and Notion; they can also be opened in the Mermaid Live Editor (`https://mermaid.live`). Rendered PNG exports are provided alongside them.
- **Scrum meeting minutes** are `.docx` Word files (editable, printable) that follow the standard meeting-minutes structure: meeting information, attendees, agenda, discussion, decisions, action items with owners and due dates, risks/blockers, next meeting, and sign-off.

## Source of truth

The deliverables are aligned with `docs/PROJECT.md`, `docs/specs/01–04`, the database migrations in `supabase/migrations/`, the Next.js route handlers, and the GitHub issues/milestones (Phase 1 delivered; Phase 2 issues #16, #19, #69–#73 due 22 December 2026).
