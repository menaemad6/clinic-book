insert into public.tenants (id, name, slug, type, status) values
  ('11111111-1111-4111-8111-111111111111', 'Dr. Ahmed Hassan Clinic', 'dr-ahmed', 'doctor', 'active'),
  ('22222222-2222-4222-8222-222222222222', 'Smile Clinic', 'smile-clinic', 'clinic', 'active')
on conflict (id) do nothing;

insert into public.doctors (id, tenant_id, name, specialty, bio, phone) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111',
   'Dr. Ahmed Hassan', 'Cardiology', 'Consultant cardiologist with 15 years of experience.', '+201000000001'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-2222-4222-8222-222222222222',
   'Dr. Mona Sabry', 'Dermatology', 'Dermatologist focused on skin and hair health.', '+201000000002'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-2222-4222-8222-222222222222',
   'Dr. Karim Fathy', 'Pediatrics', 'Pediatrician caring for children of all ages.', '+201000000003')
on conflict (id) do nothing;

insert into public.locations (id, tenant_id, doctor_id, name, address, map_url, phone, is_default) values
  ('11111111-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Downtown Clinic', '12 Tahrir St, Cairo', 'https://maps.google.com/?q=12+Tahrir+St+Cairo', '+201000000001', true),
  ('11111111-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Nasr City Branch', '5 Abbas El Akkad, Cairo', 'https://maps.google.com/?q=5+Abbas+El+Akkad+Cairo', '+201000000001', false),
  ('22222222-0000-4000-8000-000000000003', '22222222-2222-4222-8222-222222222222',
   'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Smile Clinic Main', '20 El Nasr Rd, Cairo', 'https://maps.google.com/?q=20+El+Nasr+Rd+Cairo', '+201000000002', true)
on conflict (id) do nothing;

insert into public.services (id, tenant_id, doctor_id, name, duration_min, is_default) values
  ('11111111-0000-4000-8000-0000000000a1', '11111111-1111-4111-8111-111111111111',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Consultation', 30, true),
  ('22222222-0000-4000-8000-0000000000a2', '22222222-2222-4222-8222-222222222222',
   'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Skin Consultation', 20, true),
  ('22222222-0000-4000-8000-0000000000a3', '22222222-2222-4222-8222-222222222222',
   'cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'Child Checkup', 25, true)
on conflict (id) do nothing;

insert into public.working_hours (tenant_id, doctor_id, location_id, weekday, start_time, end_time) values
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-0000-4000-8000-000000000001', 0, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-0000-4000-8000-000000000001', 1, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-0000-4000-8000-000000000001', 2, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-0000-4000-8000-000000000001', 3, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-0000-4000-8000-000000000001', 4, '09:00', '17:00'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-0000-4000-8000-000000000002', 6, '10:00', '14:00'),
  ('22222222-2222-4222-8222-222222222222', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-0000-4000-8000-000000000003', 0, '09:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-0000-4000-8000-000000000003', 1, '09:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-0000-4000-8000-000000000003', 2, '09:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-0000-4000-8000-000000000003', 3, '09:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '22222222-0000-4000-8000-000000000003', 4, '09:00', '16:00'),
  ('22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-0000-4000-8000-000000000003', 0, '10:00', '18:00'),
  ('22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-0000-4000-8000-000000000003', 1, '10:00', '18:00'),
  ('22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-0000-4000-8000-000000000003', 2, '10:00', '18:00'),
  ('22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-0000-4000-8000-000000000003', 3, '10:00', '18:00'),
  ('22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', '22222222-0000-4000-8000-000000000003', 4, '10:00', '18:00')
on conflict (doctor_id, weekday, start_time) do nothing;

insert into public.tenant_pages (tenant_id, headline, subheadline, about, preset_id, template_id) values
  ('11111111-1111-4111-8111-111111111111', 'Dr. Ahmed Hassan', 'Consultant Cardiologist, Cairo',
   'Book an in-person cardiology consultation at either of our Cairo clinics.', 'porcelain', 'classic'),
  ('22222222-2222-4222-8222-222222222222', 'Smile Clinic', 'Dermatology and pediatrics under one roof',
   'A small clinic with two doctors focused on skin, hair and child health.', 'porcelain', 'classic')
on conflict (tenant_id) do nothing;
