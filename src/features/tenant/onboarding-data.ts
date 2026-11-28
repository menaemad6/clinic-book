import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getOnboardingData() {
  const session = await createClient();
  const {
    data: { user },
  } = await session.auth.getUser();
  if (!user) return null;

  const db = createAdminClient();
  const owner = await db
    .from("users")
    .select("tenant_id, doctor_id")
    .eq("id", user.id)
    .eq("role", "owner")
    .maybeSingle();
  if (owner.error) throw owner.error;
  if (!owner.data) return null;

  const tenantId = owner.data.tenant_id;
  const scope = { tenant_id: tenantId };
  const doctorId = owner.data.doctor_id || user.id;
  const [tenant, doctor, locations, services, hours] = await Promise.all([
    db.from("tenants").select("slug, status").eq("id", tenantId).single(),
    db
      .from("doctors")
      .select("id, name, specialty, bio, photo_url")
      .match({ ...scope, id: doctorId })
      .maybeSingle(),
    db
      .from("locations")
      .select("id, name, address, map_url, phone, is_default")
      .match({ ...scope, doctor_id: doctorId })
      .order("created_at"),
    db
      .from("services")
      .select("id, name, duration_min")
      .match({ ...scope, doctor_id: doctorId })
      .eq("is_default", true)
      .order("created_at")
      .limit(1)
      .maybeSingle(),
    db
      .from("working_hours")
      .select("id, weekday, start_time, end_time")
      .match({ ...scope, doctor_id: doctorId })
      .is("location_id", null),
  ]);
  const error = tenant.error || doctor.error || locations.error || services.error || hours.error;
  if (error) throw error;
  return {
    db,
    user,
    tenantId,
    doctorId,
    tenant: tenant.data!,
    doctor: doctor.data,
    locations: locations.data!,
    service: services.data,
    hours: hours.data!,
  };
}
