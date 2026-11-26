create or replace function public.current_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select tenant_id from public.users where id = auth.uid()
$$;

create or replace function public.current_staff_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid()
$$;

create or replace function public.current_doctor_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select doctor_id from public.users where id = auth.uid()
$$;

create or replace function public.is_owner_or_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('owner', 'manager') from public.users where id = auth.uid()),
    false
  )
$$;

create or replace function public.is_active_tenant(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tenants where id = target and status = 'active'
  )
$$;

grant usage on schema public to anon, authenticated;
grant select on public.tenants, public.doctors, public.locations, public.services,
  public.working_hours, public.tenant_pages to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

alter table public.tenants enable row level security;
alter table public.users enable row level security;
alter table public.doctors enable row level security;
alter table public.locations enable row level security;
alter table public.services enable row level security;
alter table public.working_hours enable row level security;
alter table public.time_off enable row level security;
alter table public.patients enable row level security;
alter table public.bookings enable row level security;
alter table public.reminders enable row level security;
alter table public.tenant_pages enable row level security;

drop policy if exists tenants_public_read on public.tenants;
create policy tenants_public_read on public.tenants
  for select using (status = 'active');

drop policy if exists tenants_staff_read on public.tenants;
create policy tenants_staff_read on public.tenants
  for select to authenticated using (id = public.current_tenant_id());

drop policy if exists tenants_owner_write on public.tenants;
create policy tenants_owner_write on public.tenants
  for update to authenticated
  using (id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists users_staff_read on public.users;
create policy users_staff_read on public.users
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists users_owner_write on public.users;
create policy users_owner_write on public.users
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists doctors_public_read on public.doctors;
create policy doctors_public_read on public.doctors
  for select using (public.is_active_tenant(tenant_id));

drop policy if exists doctors_staff_read on public.doctors;
create policy doctors_staff_read on public.doctors
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists doctors_owner_write on public.doctors;
create policy doctors_owner_write on public.doctors
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists locations_public_read on public.locations;
create policy locations_public_read on public.locations
  for select using (public.is_active_tenant(tenant_id));

drop policy if exists locations_staff_read on public.locations;
create policy locations_staff_read on public.locations
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists locations_owner_write on public.locations;
create policy locations_owner_write on public.locations
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services
  for select using (public.is_active_tenant(tenant_id));

drop policy if exists services_staff_read on public.services;
create policy services_staff_read on public.services
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists services_owner_write on public.services;
create policy services_owner_write on public.services
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists working_hours_public_read on public.working_hours;
create policy working_hours_public_read on public.working_hours
  for select using (public.is_active_tenant(tenant_id));

drop policy if exists working_hours_staff_read on public.working_hours;
create policy working_hours_staff_read on public.working_hours
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists working_hours_owner_write on public.working_hours;
create policy working_hours_owner_write on public.working_hours
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists time_off_staff_read on public.time_off;
create policy time_off_staff_read on public.time_off
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists time_off_owner_write on public.time_off;
create policy time_off_owner_write on public.time_off
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());

drop policy if exists patients_self_read on public.patients;
create policy patients_self_read on public.patients
  for select to authenticated using (auth_user_id = auth.uid());

drop policy if exists patients_self_write on public.patients;
create policy patients_self_write on public.patients
  for all to authenticated
  using (auth_user_id = auth.uid())
  with check (auth_user_id = auth.uid());

drop policy if exists bookings_staff_read on public.bookings;
create policy bookings_staff_read on public.bookings
  for select to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and (public.current_staff_role() <> 'doctor' or doctor_id = public.current_doctor_id())
  );

drop policy if exists bookings_staff_update on public.bookings;
create policy bookings_staff_update on public.bookings
  for update to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and (public.current_staff_role() <> 'doctor' or doctor_id = public.current_doctor_id())
  )
  with check (
    tenant_id = public.current_tenant_id()
    and (public.current_staff_role() <> 'doctor' or doctor_id = public.current_doctor_id())
  );

drop policy if exists reminders_staff_read on public.reminders;
create policy reminders_staff_read on public.reminders
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists tenant_pages_public_read on public.tenant_pages;
create policy tenant_pages_public_read on public.tenant_pages
  for select using (public.is_active_tenant(tenant_id));

drop policy if exists tenant_pages_staff_read on public.tenant_pages;
create policy tenant_pages_staff_read on public.tenant_pages
  for select to authenticated using (tenant_id = public.current_tenant_id());

drop policy if exists tenant_pages_owner_write on public.tenant_pages;
create policy tenant_pages_owner_write on public.tenant_pages
  for all to authenticated
  using (tenant_id = public.current_tenant_id() and public.is_owner_or_manager())
  with check (tenant_id = public.current_tenant_id() and public.is_owner_or_manager());
