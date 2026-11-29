import type { Viewer } from "@/features/dashboard/types";
import { createClient } from "@/lib/supabase/server";

import { demoSettings } from "./fixtures";
import type { DoctorSettings } from "./types";

/** Only owners and managers may change settings (matches the RLS write policies). */
export const canEditSettings = (viewer: Viewer) =>
  viewer.role === "owner" || viewer.role === "manager";

/** Settings for one doctor in the viewer's clinic, or null when the clinic has none. */
export async function getDoctorSettings(
  viewer: Viewer,
  requestedDoctorId: string | undefined,
  demo: boolean,
): Promise<DoctorSettings | null> {
  if (demo) return demoSettings(requestedDoctorId ?? null);

  const supabase = await createClient();
  const { data: doctors, error } = await supabase
    .from("doctors")
    .select("id, name, specialty, bio, photo_url, phone")
    .eq("tenant_id", viewer.tenantId)
    .order("name");
  if (error) throw error;
  if (!doctors?.length) return null;

  const wanted = requestedDoctorId ?? viewer.doctorId;
  const doctor = doctors.find((row) => row.id === wanted) ?? doctors[0]!;

  const [services, locations, hours] = await Promise.all([
    supabase
      .from("services")
      .select("id, name, duration_min")
      .eq("tenant_id", viewer.tenantId)
      .eq("doctor_id", doctor.id)
      .order("is_default", { ascending: false })
      .limit(1),
    supabase
      .from("locations")
      .select("id, name, address, map_url, phone, is_default")
      .eq("tenant_id", viewer.tenantId)
      .eq("doctor_id", doctor.id)
      .order("created_at"),
    supabase
      .from("working_hours")
      .select("weekday, start_time, end_time")
      .eq("tenant_id", viewer.tenantId)
      .eq("doctor_id", doctor.id)
      .order("weekday"),
  ]);
  if (services.error) throw services.error;
  if (locations.error) throw locations.error;
  if (hours.error) throw hours.error;

  const service = services.data?.[0];

  return {
    doctors: doctors.map((row) => ({ id: row.id as string, name: row.name as string })),
    doctor: {
      id: doctor.id as string,
      name: doctor.name as string,
      specialty: doctor.specialty as string | null,
      bio: doctor.bio as string | null,
      photoUrl: doctor.photo_url as string | null,
      phone: doctor.phone as string | null,
    },
    service: service
      ? {
          id: service.id as string,
          name: service.name as string,
          durationMin: service.duration_min as number,
        }
      : null,
    locations: (locations.data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      address: row.address as string,
      mapUrl: row.map_url as string | null,
      phone: row.phone as string | null,
      isDefault: row.is_default as boolean,
    })),
    // Postgres `time` comes back as HH:MM:SS; the form uses HH:MM.
    hours: (hours.data ?? []).map((row) => ({
      weekday: row.weekday as number,
      startTime: String(row.start_time).slice(0, 5),
      endTime: String(row.end_time).slice(0, 5),
    })),
  };
}
