---
phase: 2
title: "DB schema + RLS"
status: pending
priority: P0
effort: "4h"
dependencies: [1]
owner: "Mena (Leader)"
issues: ["#2"]
branch: "feat/db-schema-rls"
---

# Phase 2: DB schema + RLS

## Goal

Create every table in the data model, the constraints that make booking safe, and RLS on
every table so tenant isolation is enforced by the database, not by app code.

## Files to Create / Modify

- Create: `supabase/migrations/<ts>_core_schema.sql` — enums, tables, FKs, indexes, constraints
- Create: `supabase/migrations/<ts>_rls_policies.sql` — helper functions + policies
- Create: `supabase/seed.sql` — one demo doctor tenant + one clinic tenant (2 doctors)
- Modify: `src/lib/supabase/server.ts` / `admin.ts` — confirm typed access works
- Create: `tests/integration/rls.test.ts` (or SQL test run in CI if no live DB)
- Modify: `docs/PROJECT.md` if a column changed

## Schema to implement (from `AGENTS.md` §11)

Tables: `tenants`, `users`, `doctors`, `locations`, `services`, `working_hours`,
`time_off`, `patients`, `bookings`, `reminders`, plus a minimal `tenant_pages`
(page copy/logo only; `preset_id='porcelain'`, `template_id='classic'` fixed for MVP).

Key columns / constraints:

- `tenants(id, name, slug unique, type, status default 'pending', created_at)`
- `users(id uuid = auth.users.id, tenant_id, email, role enum owner|manager|receptionist|doctor, created_at)`
- `doctors(id, tenant_id, name, specialty, bio, photo_url, phone)`
- `locations(id, tenant_id, doctor_id, name, address, map_url, phone, is_default)`
- `services(id, tenant_id, doctor_id, name, duration_min, is_default)`
- `working_hours(id, doctor_id, location_id, weekday 0–6, start_time, end_time)`
- `time_off(id, doctor_id, date, reason)`
- `patients(id, auth_user_id nullable, name, phone, email)`
- `bookings(id, tenant_id, doctor_id, location_id, service_id, patient_id nullable,
  patient_name, phone, age, start_at, end_at, status enum confirmed|cancelled|blocked,
  manage_token unique, created_at)` with **`unique(doctor_id, start_at)`**
- `reminders(id, booking_id, channel, scheduled_at, sent_at nullable, unique(booking_id, channel))`

Rules:

- Every tenant-owned row carries `tenant_id` (denormalise on `bookings` for cheap RLS).
- `status` enums via `create type`. `weekday` check `between 0 and 6`. `age` check `0–120`.
- Indexes: `bookings(doctor_id, start_at)`, `bookings(tenant_id, start_at)`,
  `working_hours(doctor_id)`, `reminders(scheduled_at)`.
- Updated-at trigger on `tenants`, `tenant_pages`, `bookings`.

## RLS

1. Helpers (security definer, stable):
   - `current_tenant_id()` → `select tenant_id from users where id = auth.uid()`
   - `current_staff_role()` → role from same row
   - `is_owner_or_manager()` → boolean
2. Enable RLS on every table.
3. Policies:
   - `tenants`: staff read own tenant; anon read `status='active'` for public page resolution.
   - `users`: read own tenant staff; owner/manager write.
   - `doctors/locations/services/working_hours/time_off`: staff read own tenant; owner/manager
     (or doctor for own doctor row) write.
   - `tenant_pages`: anon read active tenants; staff read own; owner/manager write.
   - `patients`: staff read own tenant bookings' patients; patient reads own by `auth_user_id`.
   - `bookings`: staff read own tenant (doctor role filtered to `doctor_id`); public insert via
     server (service role) only; manage updates by token via server.
   - `reminders`: staff read own tenant; server writes.
4. (Optional, deferred) Storage bucket `tenant-assets` for logo/photo uploads — safe to skip for MVP;
   store `photo_url` as an external URL until assets land.

## Tasks & Steps

1. Write the schema migration; apply with `supabase db reset` or the SQL editor.
2. Write the RLS migration; apply.
3. Write `supabase/seed.sql` with **two tenants** (solo + clinic) and known UUIDs for tests.
4. Add a small typed `Database` type (hand-written is fine) in `src/lib/supabase/types.ts`.
5. Add an integration test that asserts cross-tenant reads/writes fail (skip cleanly if no
   `SUPABASE_DB_URL` in CI, run locally and in the deploy check).
6. Document the reset + seed steps in `README.md`.

## MVP cut

One seed tenant is enough to demo; still create the second so RLS is provable. If a live SQL
test harness is heavy, keep the RLS assertions as documented manual checks in this phase and
add automated coverage in Phase 11.

## Acceptance criteria

- [ ] All 11 tables exist with FKs and constraints.
- [ ] `unique(doctor_id, start_at)` exists on `bookings`.
- [ ] RLS enabled on every table.
- [ ] Tenant A cannot read or write Tenant B rows (staff + anon).
- [ ] A doctor-role user cannot read another doctor's bookings.
- [ ] Seed creates a solo tenant and a clinic tenant with 2 doctors.

## Verification

```bash
supabase db reset          # or paste migrations in the SQL editor
psql "$SUPABASE_DB_URL" -f supabase/seed.sql
npm run typecheck && npm test
```
