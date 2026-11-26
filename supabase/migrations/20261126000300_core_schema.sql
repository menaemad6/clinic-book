do $$ begin
  create type public.tenant_type as enum ('doctor', 'clinic');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.tenant_status as enum ('pending', 'active', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.user_role as enum ('owner', 'manager', 'receptionist', 'doctor');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum ('confirmed', 'cancelled', 'blocked');
exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  type public.tenant_type not null default 'doctor',
  status public.tenant_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  email text not null,
  role public.user_role not null default 'owner',
  doctor_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  specialty text,
  bio text,
  photo_url text,
  phone text,
  created_at timestamptz not null default now()
);

alter table public.users drop constraint if exists users_doctor_id_fkey;
alter table public.users
  add constraint users_doctor_id_fkey
  foreign key (doctor_id) references public.doctors(id) on delete set null;

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  name text not null,
  address text not null,
  map_url text,
  phone text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  name text not null,
  duration_min integer not null default 30 check (duration_min between 5 and 240),
  is_default boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.working_hours (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  location_id uuid references public.locations(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  check (end_time > start_time),
  unique (doctor_id, weekday, start_time)
);

create table if not exists public.time_off (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  date date not null,
  reason text,
  unique (doctor_id, date)
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  location_id uuid not null references public.locations(id),
  service_id uuid not null references public.services(id),
  patient_id uuid references public.patients(id) on delete set null,
  patient_name text not null,
  phone text not null,
  age smallint not null check (age between 0 and 120),
  start_at timestamptz not null,
  end_at timestamptz not null,
  status public.booking_status not null default 'confirmed',
  manage_token text not null unique,
  created_at timestamptz not null default now(),
  check (end_at > start_at)
);

create unique index if not exists bookings_doctor_slot_uidx
  on public.bookings (doctor_id, start_at)
  where status <> 'cancelled';

create index if not exists bookings_tenant_start_idx
  on public.bookings (tenant_id, start_at);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  channel text not null default 'email',
  scheduled_at timestamptz not null,
  sent_at timestamptz,
  unique (booking_id, channel)
);

create index if not exists reminders_scheduled_idx
  on public.reminders (scheduled_at);

create table if not exists public.tenant_pages (
  tenant_id uuid primary key references public.tenants(id) on delete cascade,
  headline text,
  subheadline text,
  cta_label text not null default 'Book an appointment',
  about text,
  logo_url text,
  hero_image_url text,
  gallery_urls text[] not null default '{}',
  preset_id text not null default 'porcelain',
  template_id text not null default 'classic',
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (array_length(gallery_urls, 1) is null or array_length(gallery_urls, 1) <= 6)
);

create index if not exists locations_tenant_idx on public.locations (tenant_id);
create index if not exists doctors_tenant_idx on public.doctors (tenant_id);
create index if not exists working_hours_doctor_idx on public.working_hours (doctor_id);

drop trigger if exists tenants_set_updated_at on public.tenants;
create trigger tenants_set_updated_at
  before update on public.tenants
  for each row execute function public.set_updated_at();

drop trigger if exists tenant_pages_set_updated_at on public.tenant_pages;
create trigger tenant_pages_set_updated_at
  before update on public.tenant_pages
  for each row execute function public.set_updated_at();
