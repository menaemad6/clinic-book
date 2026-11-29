-- Prevent overlapping active bookings for the same doctor. The unique index
-- only catches identical start times; this catches any overlap atomically.
create extension if not exists btree_gist;

alter table public.bookings drop constraint if exists bookings_no_overlap;
alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist (
    doctor_id with =,
    tstzrange(start_at, end_at) with &&
  )
  where (status <> 'cancelled');
