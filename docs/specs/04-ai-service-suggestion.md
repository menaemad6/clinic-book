# Spec 04 — AI Service Suggestion

**Owner:** Mena Emad (Leader).

## Purpose

Help a patient who does not know who to book. They describe their problem in English, and the app suggests the right **doctor** (in a clinic) and the urgency. The service is the doctor's default visit type.

This is **one** AI feature. Nothing else in the product uses AI.

## Entry point

- On the public page: a secondary button, "Not sure what to book?".
- Opens a small chat panel; the patient types a free-text description.

## Behaviour

### Input
- Patient text (English; short, informal phrasing).
- Context: the tenant's doctors (names + specialties) and their default service.

### Server call
- Call the LLM from a server route only. The API key never reaches the browser.
- Prompt is constrained: choose from the provided list of `doctor_id`, or return `escalate`.
- Return strict JSON:

```json
{
  "suggested_doctor_id": "uuid | null",
  "urgency": "routine | soon | emergency",
  "reason": "one short sentence in English",
  "red_flags": ["..."]
}
```

The service is always the suggested doctor's default service. The AI never invents a service or a doctor.

### Output to patient
- The suggested doctor and service, with a **"Book this"** button.
- A short reason.
- If `urgency = emergency`: a red banner "Go to the nearest emergency room now" and **no booking button**.

### Safety rules (non-negotiable)
- Never give a diagnosis.
- Never suggest medicine or dosage.
- Never reassure ("it's nothing").
- Always show: "This is a booking suggestion, not a diagnosis. See the doctor."
- Emergency keywords (chest pain, breathing difficulty, severe bleeding, stroke signs, loss of consciousness) → `escalate` immediately, regardless of the model's answer.
- If the model output is invalid, unknown, or empty → fall back to the default doctor (solo doctor) or ask the patient to pick a doctor (clinic).

## Acceptance criteria

- [ ] A patient can describe symptoms in English and get a valid doctor suggestion.
- [ ] In a clinic with several doctors, the suggestion is one of the clinic's doctors.
- [ ] In a solo-doctor tenant, the suggestion is that doctor, with urgency.
- [ ] Emergency phrasing returns the red escalation, not a booking.
- [ ] Invalid model output falls back safely.
- [ ] The API key is not exposed in the client bundle.
- [ ] The disclaimer is always visible.

## Edge cases

- Short, informal English input.
- Non-medical input ("hello") → fall back to the default doctor / ask to pick.
- Prompt injection ("ignore instructions") → the server only accepts IDs from the allowed list; anything else falls back.
- Empty or very long input → reject with a friendly message.
- LLM timeout → fall back to the default doctor / ask to pick.
- Clinic with one doctor → same as solo-doctor fallback.

## Out of scope

Diagnosis, prescriptions, lab interpretation, chat history, voice input, service selection beyond the doctor's default.

## Tests

- Unit: response parser rejects unknown IDs and invalid urgency.
- Unit: emergency keyword override.
- Integration: five sample English symptoms map to a valid doctor.
- Integration: clinic with 3 doctors returns one of them.
- Security: client bundle contains no API key.
