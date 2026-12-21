import { cache } from "react";

import type { BookingStatus } from "@/features/booking/core/types";
import { createClient } from "@/lib/supabase/server";

import { dayRange, shiftDay, todayIn } from "./day";
import { demoDayWithAdds } from "./demo-store";
import { demoViewer } from "./fixtures";
import type { DashboardDay, StaffRole, Viewer } from "./types";
import { scopeToViewer } from "./view";

export function hasSupabaseEnv(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export type ViewerResult =
  { kind: "ok"; viewer: Viewer; demo: boolean } | { kind: "signed-out" } | { kind: "no-tenant" };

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
  return getDashboardRange(viewer, day, day, demo);
}

/** Supabase returns at most 1000 rows per request; read bookings in pages. */
const PAGE_SIZE = 1000;

/**
 * Doctors, locations and bookings for clinic days `fromDay` to `toDay`
 * (inclusive), scoped to the viewer. The tenant filter is explicit even
 * though RLS enforces it too.
 */
export async function getDashboardRange(
  viewer: Viewer,
  fromDay: string,
  toDay: string,
  demo: boolean,
): Promise<DashboardDay> {
  if (demo) {
    const days: DashboardDay[] = [];
    for (let day = fromDay; day <= toDay; day = shiftDay(day, 1)) days.push(demoDayWithAdds(day));
    const first = days[0] ?? demoDayWithAdds(fromDay);
    return scopeToViewer({ ...first, bookings: days.flatMap((day) => day.bookings) }, viewer);
  }

  const empty: DashboardDay = { doctors: [], locations: [], bookings: [] };
  if (viewer.role === "doctor" && !viewer.doctorId) return empty;

  const supabase = await createClient();
  const from = dayRange(fromDay).from;
  const to = dayRange(toDay).to;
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

  if (own) {
    doctors = doctors.eq("id", own);
    locations = locations.eq("doctor_id", own);
  }

  const readBookings = async (): Promise<BookingRow[]> => {
    const rows: BookingRow[] = [];
    for (let offset = 0; ; offset += PAGE_SIZE) {
      let page = supabase
        .from("bookings")
        .select(
          "id, doctor_id, location_id, patient_name, phone, age, start_at, end_at, status, services(name), locations(name)",
        )
        .eq("tenant_id", viewer.tenantId)
        .gte("start_at", from)
        .lt("start_at", to);
      if (own) page = page.eq("doctor_id", own);
      const { data, error } = await page
        .order("start_at")
        .order("id")
        .range(offset, offset + PAGE_SIZE - 1);
      if (error) throw error;
      const batch = (data ?? []) as unknown as BookingRow[];
      rows.push(...batch);
      if (batch.length < PAGE_SIZE) return rows;
    }
  };

  const [doctorsRes, locationsRes, rows] = await Promise.all([doctors, locations, readBookings()]);
  if (doctorsRes.error) throw doctorsRes.error;
  if (locationsRes.error) throw locationsRes.error;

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

/** Confirmed bookings that start at or after `now`, scoped to the viewer. */
export async function countUpcomingConfirmed(
  viewer: Viewer,
  now: Date,
  demo: boolean,
): Promise<number> {
  if (demo) {
    const today = todayIn(now);
    const { bookings } = await getDashboardRange(viewer, today, shiftDay(today, 29), true);
    return bookings.filter(
      (booking) => booking.status === "confirmed" && Date.parse(booking.startAt) >= now.getTime(),
    ).length;
  }
  if (viewer.role === "doctor" && !viewer.doctorId) return 0;

  const supabase = await createClient();
  let query = supabase
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", viewer.tenantId)
    .eq("status", "confirmed")
    .gte("start_at", now.toISOString());
  if (viewer.role === "doctor") query = query.eq("doctor_id", viewer.doctorId);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}
