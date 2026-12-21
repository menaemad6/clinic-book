# Sequence Diagrams â€” Klinic

**Project:** Klinic â€” Multi-tenant doctor booking platform  
**Deliverable:** Sequence diagrams for the critical flows  
**Version:** 1.0 â€” 20 December 2026

The diagrams below cover the main runtime interactions: booking with concurrency protection and confirmation email, booking management via the tokenized link, the 24-hour reminder scheduler, the Phase 2 AI clinic Q&A chatbot, and the `.ics` calendar download.

**Rendered exports:** [Booking PNG](rendered/sequence-booking.png) / [SVG](rendered/sequence-booking.svg) · [Manage PNG](rendered/sequence-manage.png) / [SVG](rendered/sequence-manage.svg) · [Reminders PNG](rendered/sequence-reminders.png) / [SVG](rendered/sequence-reminders.svg) · [AI chat PNG](rendered/sequence-ai-chat.png) / [SVG](rendered/sequence-ai-chat.svg) · [.ics PNG](rendered/sequence-ics.png) / [SVG](rendered/sequence-ics.svg)

---

## 1. Availability lookup and booking with conflict handling

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant UI as Public Page (Booking Form)
    participant API as Next.js API Routes
    participant Availability as Availability Service
    participant Engine as Availability Engine
    participant Booking as Booking Service
    participant DB as Supabase Postgres (RLS)
    participant Reminders as Reminder Scheduler
    participant Mail as Email Service (Resend)

    Patient->>UI: Open clinic page and select a date
    UI->>API: GET /api/availability?doctorId&date
    API->>Availability: getAvailability(doctorId, date, now)
    Availability->>DB: Load active tenant, doctor, default service, locations
    Availability->>DB: Load working_hours, time_off, active bookings
    Availability->>Engine: generateSlots(input)
    Engine-->>Availability: Slots honoring duration + 5 min buffer
    Availability-->>API: slots [{startAt, endAt, locationId}]
    API-->>UI: 200 { slots }
    UI-->>Patient: Show available time slots

    Patient->>UI: Choose slot and location, enter name, phone, age, email
    UI->>API: POST /api/bookings
    API->>API: Rate limit + validate schema (zod)
    API->>Booking: createBooking(input)
    Booking->>DB: Verify service and location belong to doctor
    Booking->>Booking: Normalize Egyptian mobile to E.164
    Booking->>Availability: getAvailability(doctorId, date, serviceId)
    Availability-->>Booking: Current slots
    Booking->>Engine: findSlot(slots, startAt, locationId)
    alt Slot missing or taken
        Booking-->>API: 409 This time is no longer available
        API-->>UI: 409 error message
        UI->>API: GET /api/availability again
        UI-->>Patient: Refresh slots and show conflict message
    else Slot available
        Booking->>DB: Upsert patient by phone
        Booking->>DB: INSERT booking (status=confirmed, random manage_token)
        alt Unique / overlap constraint violation (23P01 / 23505)
            DB-->>Booking: Conflict error
            Booking-->>API: 409 This time was just taken
            API-->>UI: 409 conflict message
            UI-->>Patient: Refresh slots and ask to pick another time
        else Inserted
            DB-->>Booking: Booking row
            Booking->>Reminders: Insert confirmation row + email row (scheduled_at = start - 24h)
            Booking->>Mail: sendBookingConfirmation(bookingId)
            Mail->>DB: Read booking, doctor, location, service, patient email
            Mail->>Mail: Render confirmation template (doctor, time, location address, manage link)
            Mail->>Mail: Send via Resend (retry once on failure)
            Mail->>DB: Mark confirmation reminder sent_at
            Booking-->>API: 201 booking + manageToken
            API-->>UI: 201 { booking, manageToken }
            UI-->>Patient: Confirmation screen with details, manage link, add-to-calendar
        end
    end
```

---

## 2. Manage booking: reschedule and cancel via tokenized link

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant UI as Manage Booking Page
    participant API as Booking API Routes
    participant Booking as Booking Service
    participant Availability as Availability Service
    participant Engine as Availability Engine
    participant DB as Supabase Postgres

    Patient->>UI: Open /booking/{manage_token}
    UI->>Booking: getBookingDetails(token)
    Booking->>DB: SELECT booking joined with doctor, location, service, patient
    alt Unknown token
        Booking-->>UI: null
        UI-->>Patient: Friendly booking not found page
    else Valid token
        DB-->>Booking: Booking details
        Booking-->>UI: BookingDetails
        UI-->>Patient: Show details, status, reschedule/cancel controls

        Patient->>UI: Pick new slot and confirm reschedule
        UI->>API: POST /api/bookings/{token}/reschedule { startAt }
        API->>Booking: rescheduleBooking(token, startAt)
        Booking->>DB: Read booking by manage_token
        Booking->>Booking: Reject cancelled or blocked bookings
        Booking->>Availability: getAvailability(doctorId, newDate, serviceId)
        Availability-->>Booking: Candidate slots
        Booking->>Engine: findSlot(slots, newStartAt, locationId)
        alt New slot unavailable
            Booking-->>API: 409 That time is not available
            API-->>UI: 409 error
            UI-->>Patient: Show conflict and refresh slots
        else New slot available
            Booking->>DB: UPDATE booking SET start_at, end_at WHERE id AND status=confirmed
            Note over DB: Old slot is freed in the same statement - overlap constraint guards races
            Booking->>DB: UPDATE unsent email reminder scheduled_at = newStart - 24h
            Booking->>DB: Re-read details
            Booking-->>API: 200 updated booking
            API-->>UI: 200 { booking }
            UI-->>Patient: Show updated confirmed booking
        end

        Patient->>UI: Click Cancel booking
        UI->>API: POST /api/bookings/{token}/cancel
        API->>Booking: cancelBooking(token)
        Booking->>DB: Read booking by manage_token
        alt Already cancelled
            Booking-->>API: 200 booking (idempotent)
        else Confirmed or blocked
            Booking->>DB: UPDATE bookings SET status=cancelled WHERE id
            Note over DB: Cancelled rows are excluded from uniqueness and availability
            Booking-->>API: 200 cancelled booking
        end
        API-->>UI: 200 { booking }
        UI-->>Patient: Read-only cancelled state
    end
```

---

## 3. Scheduled 24-hour reminder job

```mermaid
sequenceDiagram
    autonumber
    participant Cron as Scheduler (Vercel / GitHub Actions Cron)
    participant Route as GET /api/cron/reminders
    participant Reminders as Reminder Service
    participant DB as Supabase Postgres
    participant Mail as Email Service (Resend)

    Cron->>Route: GET /api/cron/reminders (Authorization: Bearer CRON_SECRET)
    alt Missing/invalid secret
        Route-->>Cron: 401 Unauthorized
    else Authorized
        Route->>Reminders: sendDueReminders(now)
        Reminders->>DB: Select unsent email reminders due within Â±1 hour
        DB-->>Reminders: Candidate rows with joined booking status/start_at
        loop Each due reminder
            alt Booking cancelled or outside 23-25h window
                Reminders->>DB: Mark reminder sent_at = now (skipped)
            else Booking confirmed inside window and patient email exists
                Reminders->>DB: Load booking details (doctor, location, service)
                Reminders->>Mail: sendEmail(reminder message with Confirm and Cancel links)
                Mail->>Mail: POST Resend (retry once on failure)
                alt Sent
                    Mail-->>Reminders: { sent: true }
                    Reminders->>DB: Mark reminder sent_at = now
                else Failed or skipped
                    Mail-->>Reminders: { sent: false }
                    Reminders-->>Route: Increment failed (reminder stays unsent for next run)
                end
            end
        end
        Reminders-->>Route: { checked, sent, skipped, failed }
        Route-->>Cron: 200 result summary
    end
```

---

## 4. AI clinic Q&A chatbot (Phase 2)

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant Widget as Floating Chat Widget
    participant API as POST /api/ai/chat
    participant AI as AI Chat Service
    participant DB as Supabase Postgres
    participant Groq as Groq API (server-side)

    Patient->>Widget: Open chat and ask a clinic question
    Widget->>API: POST /api/ai/chat { tenantId, messages }
    API->>API: Rate limit + zod validation (last 10 messages, each text max 1000 chars)
    API->>AI: chat(tenantId, messages)
    AI->>AI: Emergency keyword pre-check
    AI->>DB: Load active tenant, doctors, services, locations, working_hours
    alt Emergency phrase detected
        AI-->>API: { reply: emergency message, suggestedDoctorId: null, emergency: true }
        API-->>Widget: 200 emergency response
        Widget-->>Patient: Red emergency banner, no booking button
    else Normal clinic question
        alt GROQ_API_KEY configured
            AI->>Groq: POST /v1/chat/completions (grounded system prompt, strict JSON)
            alt Model returns valid JSON
                Groq-->>AI: { reply, suggested_doctor_id, emergency }
                AI->>AI: Validate doctor ID against tenant's allowed IDs
            else Timeout, HTTP error, or invalid JSON
                Groq-->>AI: Error / invalid output
                AI->>AI: Deterministic clinic FAQ fallback from tenant data
            end
        else Key missing
            AI->>AI: Deterministic clinic FAQ fallback from tenant data
        end
        AI-->>API: { reply, suggestedDoctorId, emergency }
        API-->>Widget: 200 response
        Widget-->>Patient: Typing animation, answer, disclaimer, optional doctor card + Book CTA
    end
```

---

## 5. Add-to-calendar `.ics` download (Phase 2)

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant UI as Confirmation / Manage Page
    participant Route as GET /api/bookings/{token}/calendar.ics
    participant Booking as Booking Service
    participant Calendar as Calendar Service
    participant DB as Supabase Postgres

    Patient->>UI: Click Add to calendar
    UI->>Route: GET /api/bookings/{manage_token}/calendar.ics
    Route->>Booking: getBookingDetails(token)
    Booking->>DB: SELECT booking by manage_token with doctor/location/service
    alt Unknown token
        Booking-->>Route: null
        Route-->>UI: 404 Not found
    else Valid token
        DB-->>Booking: Booking details
        Booking-->>Route: BookingDetails
        Route->>Calendar: buildIcs(booking)
        Calendar->>Calendar: Escape text, format UTC times, fold lines to 75 octets
        Calendar-->>Route: VCALENDAR with one VEVENT
        Route-->>UI: 200 text/calendar attachment
        UI-->>Patient: Download klinic-booking.ics
    end
```

## Sequence design notes

- **Atomicity:** `bookings` has both a partial unique index on `(doctor_id, start_at)` and a GiST exclusion constraint on `(doctor_id, tstzrange(start_at, end_at))` filtered to `status <> 'cancelled'`. Conflict codes `23505` and `23P01` map to HTTP 409.
- **Time handling:** All wall-clock working hours are interpreted in `Africa/Cairo` and converted to UTC instants; availability returns ISO timestamps; booking window is 30 days from today (same-day allowed, no minimum notice).
- **Email idempotency:** Reminder rows (`confirmation`, `email`) act as idempotency keys; `sent_at` is set only after successful send or deliberate skip; failed sends remain unsent and are counted for retry.
- **Security:** Public booking routes validate with zod and rate-limit by client key; manage actions are authorized by the random `manage_token`; service-role Supabase calls stay server-side; cron requires `CRON_SECRET`; AI calls stay server-side with `GROQ_API_KEY`.

