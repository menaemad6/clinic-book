# Spec 01 — Landing Page, Signup & Onboarding

**Owner:** Mena (landing page) + Joliano Raafta (signup & onboarding).

## Purpose

Give a doctor or clinic a public landing page, a fast signup, and a guided setup that ends with a **live booking page on their own subdomain**.

## Users

- Visitor (doctor or clinic owner) who has never heard of the product.
- Newly signed-up doctor who must configure a page before it goes live.

## Public landing page (`/`)

### Sections
1. **Header** — logo (placeholder), links: How it works, Features, Login, CTA "Create your page".
2. **Hero** — headline, one-line promise, primary CTA, product screenshot.
3. **How it works** — 3 steps: sign up → set your hours → share your link.
4. **Features** — own page, online booking, reminders, dashboard.
5. **FAQ** — 4–5 questions.
6. **Footer** — links.

### Rules
- English only in Phase 1 (`dir="ltr"`); Arabic + RTL are Phase 2.
- Mobile first (360px), one primary CTA per screen.
- No pricing section in Phase 1.
- No fake testimonials or fake numbers.

## Signup (`/signup`)

### Fields
| Field | Rules |
|---|---|
| Full name | required, 2–80 chars |
| Email | required, valid, unique |
| Account type | `doctor` or `clinic` |
| Practice name | required, 2–80 chars |
| Subdomain (slug) | required, unique, 3–30 chars, `a-z 0-9 -`, cannot start/end with `-` |
| Terms | required checkbox |

### Subdomain rules
- Reserved slugs blocked: `www`, `app`, `admin`, `api`, `dashboard`, `login`, `signup`, `mail`, `support`, `blog`.
- Checked live against the `tenants.slug` unique index.
- Preview: `your-slug.klinic.website`.

### Flow
1. Validate fields.
2. Create auth user + tenant + owner user.
3. Sign the new owner in immediately. Phase 1 auto-confirms the demo account and does not send a signup verification email.
4. Redirect to `/onboarding`.

Login stays passwordless: the user enters an email and receives a sign-in link.

## Onboarding wizard (`/onboarding`)

### Step 1 — Profile
- Doctor name, specialty, short bio, photo upload.

### Step 2 — Locations
- Add **one or more** locations. Each has: name, address, map link, phone.
- One location is marked as default.
- A doctor cannot publish with zero locations.

### Step 3 — Service
- One visit type: name (e.g., "Consultation"), duration in minutes.
- A 5-minute buffer is applied automatically.

### Step 4 — Working hours
- Weekly schedule: per weekday, start and end time, or closed.
- Hours apply to the doctor (and are shown per location).
- Time zone: Africa/Cairo.

### Step 5 — Publish
- Review summary, then "Publish page".
- Sets `tenant.status = 'active'` and the page becomes reachable at `<slug>.<domain>`.

### Rules
- The wizard saves progress, so a refresh does not lose data.
- A page cannot be published without: name, specialty, one service, **one location**, and at least one working day.
- The doctor can return to onboarding later from the dashboard.

## Data touched

`tenants`, `users`, `doctors`, `locations`, `services`, `working_hours`.

## Acceptance criteria

- [ ] A visitor can go from `/` to a live page without help.
- [ ] Duplicate email is rejected with a clear message.
- [ ] Duplicate or reserved subdomain is rejected with a clear message.
- [ ] A doctor can add two or more locations during onboarding.
- [ ] A page cannot be published with missing required fields, including zero locations.
- [ ] The public page loads at `<slug>.<domain>` after publish.
- [ ] English copy and layout work on every screen.
- [ ] All screens work at 360px width.

## Edge cases

- Slug taken between validation and submit → server returns a conflict, user picks another.
- Photo upload fails → user can continue and add the photo later.
- Refresh mid-wizard → progress restored.
- Email already registered → offer login instead.
- Clinic signup → only the owner is created; additional doctors are added from the dashboard.
- Deleting a location that has future bookings → blocked; user must move or cancel those bookings first.

## Out of scope

Payments, pricing, custom domains, email marketing, multi-doctor onboarding, reviews.

## Tests

- Unit: slug validation (invalid chars, reserved, length, duplicates).
- Unit: publish-readiness check (profile, service, location, hours).
- E2E: signup → onboarding with 2 locations → publish → page loads.
- E2E: duplicate slug shows error.
- E2E: publish blocked when there are zero locations.
