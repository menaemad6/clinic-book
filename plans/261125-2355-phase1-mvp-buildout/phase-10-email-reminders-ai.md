---
phase: 10
title: "Email/reminders + AI"
status: pending
priority: P0
effort: "5h"
dependencies: [3, 5]
owner: "Mena (Leader)"
issues: ["#16", "#17"]
branch: "feat/email-and-reminders"
---

# Phase 10: Email/reminders + AI

## Goal

Close the demo loop: send a confirmation email on booking, send exactly one 24h reminder with
working confirm/cancel links, and ship the one AI feature (symptom → suggested doctor) safely.

## Files to Create / Modify

- Create: `src/lib/email/send.ts` — provider wrapper (Resend if `RESEND_API_KEY`, else console log)
- Create: `src/lib/email/templates/{confirmation,reminder}.tsx` — or plain HTML strings
- Create: `src/features/reminders/send-confirmation.ts` — called from `POST /api/bookings`
- Create: `src/features/reminders/run-due.ts` — selects 23–25h confirmed bookings, sends, marks
- Create: `src/app/api/cron/reminders/route.ts` — protected by `CRON_SECRET`
- Create: `src/features/ai/suggest.ts` — prompt + strict parser + emergency override
- Modify: `src/server/api/ai/suggest/route.ts` — real implementation
- Create: `src/features/tenant-page/sections/AiPanel.tsx` — "Not sure what to book?" panel
- Create: `tests/unit/reminders/window.test.ts`, `tests/unit/ai/parser.test.ts`

## Confirmation email (Spec 03)

- Trigger: immediately after a booking is created (inside the same route, best-effort).
- Content: doctor, date, time, **the booking's location address**, manage link.
- Sent once per booking; failure logged and retried once; a cancelled booking keeps its email
  (link shows cancelled state).

## Reminders (Spec 03)

- Cron hourly (Vercel cron **or** Supabase cron) → `POST/GET /api/cron/reminders` with secret.
- Find `confirmed` bookings starting in **23–25 hours** (Africa/Cairo); skip already reminded
  or cancelled.
- One email: doctor, date, time, **booking's location address**, Confirm + Cancel links built
  from `manage_token`.
- Set `reminders.sent_at`; `unique(booking_id, channel)` prevents duplicates (run twice = one email).
- Email only in Phase 1.

## AI suggestion (Spec 04)

- Server-only. Context = tenant's doctors (name + specialty) + default service.
- Prompt constrains output to allowed `doctor_id`s or `escalate`.
- Return strict JSON `{ suggested_doctor_id, urgency: routine|soon|emergency, reason, red_flags }`.
- **Emergency keyword override** (chest pain, breathing difficulty, severe bleeding, stroke
  signs, loss of consciousness) → escalate regardless of model.
- Invalid/unknown/empty/timeout → fallback: solo doctor → that doctor + `routine`; clinic →
  ask the patient to pick.
- Output: suggested doctor + service + "Book this" button + short reason + **always** the
  disclaimer "This is a booking suggestion, not a diagnosis. See the doctor."
- Emergency → red banner "Go to the nearest emergency room now", no booking button.
- Never diagnose, never recommend medicine/dosage, never reassure.

## Tasks & Steps

1. Build the email wrapper; no key → log the full email to console (demo-friendly).
2. Wire confirmation into `createBooking` (post-commit, non-blocking).
3. Build reminder query + sender + cron route + secret + `vercel.json` cron entry.
4. Build AI prompt/parser with a strict allow-list and the emergency override; unit-test both.
5. Wire the AI panel into the public page CTA; show disclaimer on every answer.
6. Verify the client bundle has no AI/email key.

## MVP cut

Console email is acceptable for the demo if no provider key; the reminder cron can be triggered
manually for the demo. AI fallback to the default doctor is acceptable if no LLM key.

## Acceptance criteria

- [ ] Confirmation email sent once per booking with the correct location address + manage link.
- [ ] Reminder sent exactly once, 23–25h before, using the booking's location.
- [ ] Reminder Confirm/Cancel links work.
- [ ] AI returns a valid doctor for sample symptoms; clinic returns one of its doctors.
- [ ] Emergency phrasing → red escalation, no booking button.
- [ ] Invalid model output falls back safely; disclaimer always visible.
- [ ] No AI/email key in the client bundle.

## Verification

```bash
npm run lint && npm run typecheck && npm test && npm run build
npm run test:e2e -- ai
```
