# Klinic — Final Deliverables

**Project:** Klinic — Multi-tenant doctor booking platform  
**Team:** Mena Emad (Leader), Joliano Raafta, Abanob Reda, Andrew Nagy  
**Submitted:** 22 December 2026

This folder contains the final lab deliverables: one clear diagram per type for the whole app, requirements, sprint cycles, and the two Scrum meeting minutes as Word documents.

## Contents

| File | Description |
|---|---|
| [`01-diagrams/use-case-diagram.md`](01-diagrams/use-case-diagram.md) | One simple use case diagram for the whole app (actors + main use cases). |
| [`01-diagrams/class-diagram.md`](01-diagrams/class-diagram.md) | One simple domain class diagram for the whole app (main entities + relationships). |
| [`01-diagrams/sequence-diagram.md`](01-diagrams/sequence-diagram.md) | One simple sequence diagram for the core booking flow. |
| [`01-diagrams/state-diagram.md`](01-diagrams/state-diagram.md) | One simple booking lifecycle state diagram. |
| [`02-requirements/requirements.md`](02-requirements/requirements.md) | Functional requirements (FR-*) and non-functional requirements (NFR-*) with acceptance criteria. |
| [`03-sprints/sprint-cycles.md`](03-sprints/sprint-cycles.md) | Scrum process, definition of done, sprint cycles, backlog summary, ceremonies and risks. |
| [`04-scrum-meetings/2026-11-25-kickoff-scrum-minutes.docx`](04-scrum-meetings/2026-11-25-kickoff-scrum-minutes.docx) | Word minutes of the first meeting (project start, 25 Nov 2026): research, scope, stack, division of work. |
| [`04-scrum-meetings/2026-12-20-phase2-review-scrum-minutes.docx`](04-scrum-meetings/2026-12-20-phase2-review-scrum-minutes.docx) | Word minutes of the second meeting (20 Dec 2026): Phase 1 review, problems, Phase 2 scope and division of work. |

## Rendered diagram images

Ready-to-open exports are in [`01-diagrams/rendered/`](01-diagrams/rendered/); each diagram has a PNG and an SVG.

| Diagram | PNG | SVG |
|---|---|---|
| Use case | `use-case-diagram.png` | `use-case-diagram.svg` |
| Class | `class-diagram.png` | `class-diagram.svg` |
| Sequence | `sequence-diagram.png` | `sequence-diagram.svg` |
| State | `state-diagram.png` | `state-diagram.svg` |

## Formats

- **Diagrams** are written in Mermaid Markdown so they render directly in GitHub, GitLab, VS Code, Obsidian and Notion; they can also be opened in the Mermaid Live Editor (`https://mermaid.live`). Rendered PNG and SVG exports are provided alongside them.
- **Scrum meeting minutes** are `.docx` Word files following the standard meeting-minutes structure: meeting information, attendees, agenda, discussion, decisions, action items, responsible owners, due dates, risks, next meeting, and sign-off.

## Source of truth

The deliverables are aligned with `docs/PROJECT.md`, `docs/specs/01–04`, `docs/SRS.md`, `docs/UML.md`, the database migrations in `supabase/migrations/`, the Next.js route handlers, and the GitHub issues/milestones.
