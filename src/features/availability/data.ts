import { createAdminClient } from "@/lib/supabase/admin";
import type { Slot } from "@/features/booking/core/types";

import { generateSlots } from "./engine";
import { addDays, cairoTimeToUtc, isWithinBookingWindow } from "./time";

export type AvailabilityContext = {
  date: string;
  doctor: { id: string; name: string; tenantId: string };
  service: { id: string; name: string; durationMin: number };
  locationIds: string[];
  slots: Slot[];
};

export type AvailabilityError = { status: number; message: string };

export type AvailabilityResult =
  | { ok: true; value: AvailabilityContext }
  | { ok: false; error: AvailabilityError };

export async function getAvailability(
  doctorId: string,
  date: string,
  now = new Date(),
  requestedServiceId?: string,
): Promise<AvailabilityResult> {
  if (!isWithinBookingWindow(date, now)) {
    return { ok: false, error: { status: 400, message: "Choose a date within the next 30 days." } };
  }

  const admin = createAdminClient();
  const { data: doctor, error: doctorError } = await admin
    .from("doctors")
    .select("id, name, tenant_id")
    .eq("id", doctorId)
    .maybeSingle();

  if (doctorError) throw doctorError;
  if (!doctor) {
    return { ok: false, error: { status: 404, message: "Doctor not found." } };
  }

  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .select("status")
    .eq("id", doctor.tenant_id)
    .maybeSingle();

  if (tenantError) throw tenantError;
  if (!tenant || tenant.status !== "active") {
    return { ok: false, error: { status: 404, message: "Doctor not found." } };
  }

  const [{ data: services, error: servicesError }, { data: locations, error: locationsError }] =
    await Promise.all([
      admin
        .from("services")
        .select("id, name, duration_min, is_default")
        .eq("doctor_id", doctorId)
        .order("is_default", { ascending: false })
        .order("created_at"),
      admin.from("locations").select("id").eq("doctor_id", doctorId).order("created_at"),
    ]);

  if (servicesError) throw servicesError;
  if (locationsError) throw locationsError;

  const service =
    (requestedServiceId ? services?.find((row) => row.id === requestedServiceId) : undefined) ??
    services?.[0];
  if (!service) {
    return {
      ok: true,
      value: {
        date,
        doctor: { id: doctor.id, name: doctor.name, tenantId: doctor.tenant_id },
        service: { id: "", name: "", durationMin: 0 },
        locationIds: [],
        slots: [],
      },
    };
  }

  const dayStart = cairoTimeToUtc(date, "00:00");
  const dayEnd = cairoTimeToUtc(addDays(date, 1), "00:00");

  const [
    { data: hours, error: hoursError },
    { data: timeOff, error: timeOffError },
    { data: bookings, error: bookingsError },
  ] = await Promise.all([
    admin
      .from("working_hours")
      .select("location_id, weekday, start_time, end_time")
      .eq("doctor_id", doctorId),
    admin.from("time_off").select("id").eq("doctor_id", doctorId).eq("date", date).maybeSingle(),
    admin
      .from("bookings")
      .select("start_at, end_at")
      .eq("doctor_id", doctorId)
      .neq("status", "cancelled")
      .gte("start_at", dayStart.toISOString())
      .lt("start_at", dayEnd.toISOString()),
  ]);

  if (hoursError) throw hoursError;
  if (timeOffError) throw timeOffError;
  if (bookingsError) throw bookingsError;

  const locationIds = (locations ?? []).map((row) => row.id as string);
  const slots = generateSlots({
    date,
    now,
    durationMin: service.duration_min,
    locationIds,
    workingHours: (hours ?? []).map((row) => ({
      locationId: (row.location_id as string | null) ?? null,
      weekday: row.weekday as number,
      startTime: String(row.start_time),
      endTime: String(row.end_time),
    })),
    timeOff: Boolean(timeOff),
    bookings: (bookings ?? []).map((row) => ({
      startAt: row.start_at as string,
      endAt: row.end_at as string,
    })),
  });

  return {
    ok: true,
    value: {
      date,
      doctor: { id: doctor.id, name: doctor.name, tenantId: doctor.tenant_id },
      service: {
        id: service.id,
        name: service.name,
        durationMin: service.duration_min,
      },
      locationIds,
      slots,
    },
  };
}
