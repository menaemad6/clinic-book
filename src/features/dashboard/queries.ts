import { cache } from "react";

import type { BookingStatus } from "@/features/booking/core/types";
import { createClient } from "@/lib/supabase/server";

import { dayRange } from "./day";
import { demoDayWithAdds } from "./demo-store";
import { demoViewer } from "./fixtures";
import type { DashboardDay, StaffRole, Viewer } from "./types";
import { scopeToViewer } from "./view";

export function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export type ViewerResult =
  | { kind: "ok"; viewer: Viewer; demo: boolean }
  | { kind: "signed-out" }
  | { kind: "no-tenant" };

/** The signed-in staff member, resolved once per request. */
export const getViewer = cache(async (): Promise<ViewerResult> => {
  if (!hasSupabaseEnv()) return { kind: "ok", viewer: demoViewer, demo: true };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { kind: "signed-out" };

  const { data, error } = await supabase
    .from("users")
    .select("tenant_id, role, doctor_id")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return { kind: "no-tenant" };

  return {
    kind: "ok",
    demo: false,
    viewer: {
      userId: user.id,
      tenantId: data.tenant_id as string,
      role: data.role as StaffRole,
      doctorId: (data.doctor_id as string | null) ?? null,
    },
  };
});

type Named = { name: string } | { name: string }[] | null;

type BookingRow = {
  id: string;
  doctor_id: string;
  location_id: string;
  patient_name: string;
  phone: string;
  age: number;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  services: Named;
  locations: Named;
};

const nameOf = (value: Named) => (Array.isArray(value) ? value[0]?.name : value?.name) ?? "";

/** Doctors, locations and bookings for one clinic day, scoped to the viewer. */
export async function getDashboardDay(
  viewer: Viewer,
  day: string,
  demo: boolean,
): Promise<DashboardDay> {
  if (demo) return scopeToViewer(demoDayWithAdds(day), viewer);

  const empty: DashboardDay = { doctors: [], locations: [], bookings: [] };
  if (viewer.role === "doctor" && !viewer.doctorId) return empty;

  const supabase = await createClient();
  const { from, to } = dayRange(day);
  const own = viewer.role === "doctor" ? viewer.doctorId : null;

  let doctors = supabase
    .from("doctors")
    .select("id, name, specialty")
    .eq("tenant_id", viewer.tenantId)
    .order("name");
  let locations = supabase
    .from("locations")
    .select("id, name, doctor_id")
    .eq("tenant_id", viewer.tenantId)
    .order("name");
  let bookings = supabase
    .from("bookings")
    .select(
      "id, doctor_id, location_id, patient_name, phone, age, start_at, end_at, status, services(name), locations(name)",
    )
    .eq("tenant_id", viewer.tenantId)
    .gte("start_at", from)
    .lt("start_at", to)
    .order("start_at");

  if (own) {
    doctors = doctors.eq("id", own);
    locations = locations.eq("doctor_id", own);
    bookings = bookings.eq("doctor_id", own);
  }

  const [doctorsRes, locationsRes, bookingsRes] = await Promise.all([
    doctors,
    locations,
    bookings,
  ]);
  if (doctorsRes.error) throw doctorsRes.error;
  if (locationsRes.error) throw locationsRes.error;
  if (bookingsRes.error) throw bookingsRes.error;

  const rows = (bookingsRes.data ?? []) as unknown as BookingRow[];

  return scopeToViewer(
    {
      doctors: (doctorsRes.data ?? []).map((row) => ({
        id: row.id as string,
        name: row.name as string,
        specialty: (row.specialty as string | null) ?? null,
      })),
      locations: (locationsRes.data ?? []).map((row) => ({
        id: row.id as string,
        name: row.name as string,
        doctorId: row.doctor_id as string,
      })),
      bookings: rows.map((row) => ({
        id: row.id,
        doctorId: row.doctor_id,
        locationId: row.location_id,
        locationName: nameOf(row.locations),
        serviceName: nameOf(row.services),
        patientName: row.patient_name,
        phone: row.phone,
        age: row.age,
        startAt: row.start_at,
        endAt: row.end_at,
        status: row.status,
      })),
    },
    viewer,
  );
}
