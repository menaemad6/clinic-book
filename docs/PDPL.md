# Klinic personal data handling

This Phase 2 policy describes the booking platform under Egypt's Personal Data Protection Law. The owner should confirm legal bases, processor agreements, transfer authorizations and retention periods with qualified counsel before production processing. See the [Personal Data Protection Center](https://pdpc.gov.eg/en/laws-regulations).

## Data map

| Data | Fields | Purpose |
| --- | --- | --- |
| Account | Name, email, role | Authentication and clinic access |
| Patient | Name, phone, age, optional email | Arrange and manage bookings |
| Booking | Doctor, service, location, time, status, manage token | Scheduling and management |
| Clinic | Profile, contact, locations, hours | Public clinic page and availability |
| Reminder | Booking ID, scheduled and sent times | Deliver appointment messages |
| AI | Question text | Answer clinic questions through Groq |
| Analytics | Booking metadata | Summarize appointment activity |

No medical records, diagnoses or prescriptions are supported. Users should avoid medical details in questions.

## Basis and consent

Booking and account processing supports requested services. Obtain appropriate informed consent where required, particularly for optional AI processing. The Phase 2 page provides notice. A consent database and automated deletion workflow are outside this issue. The owner must assess the applicable lawful basis and consent requirements.

## Processors and transfers

Supabase provides database and authentication services, Vercel hosts the app, Resend delivers email, and Groq processes AI questions. Processing may occur outside Egypt. The owner must review contracts, locations, safeguards and any required transfer approvals.

## Retention and rights

Retain data only as needed for service delivery and applicable obligations. The owner must establish and enforce specific retention periods. Patients can contact their clinic or the platform owner to request access, correction or deletion. Verify identity and assess legal retention obligations before acting.

## Incidents and contact

Report suspected breaches to the clinic or privacy@klinic.website. The owner should investigate, contain and document incidents and assess notification duties with legal counsel. Confirm the mailbox is monitored before publishing.

## Scope

Phase 2 includes the public privacy notice and this inventory. Automated consent management and deletion are deferred.

