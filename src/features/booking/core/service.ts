import { randomBytes } from "node:crypto";

import type { BookingDTO, BookingRequest, Slot } from "@/features/booking/core/types";
import { getAvailability } from "@/features/availability/data";
import { findSlot } from "@/features/availability/engine";
import { cairoDateOf } from "@/features/availability/time";
import { createAdminClient } from "@/lib/supabase/admin";

import { normalizeEgyptianPhone } from "./phone";

type Admin = ReturnType<typeof createAdminClient>;

export type BookingDetails = {
  id: string;
  status: "confirmed" | "cancelled" | "blocked";
  startAt: string;
  endAt: string;
  manageToken: string;
  patientName: string;
  phone: string;
  age: number;
  patientEmail: string | null;
  doctorName: string;
  doctorPhone: string | null;
  locationName: string;
  locationAddress: string;
  locationMapUrl: string | null;
  serviceName: string;
  durationMin: number;
};

export type BookingError = { status: number; message: string };

export type BookingResult =
  | { ok: true; booking: BookingDTO; manageToken: string }
  | { ok: false; error: BookingError };

const CONFLICT_CODES = new Set(["23505", "23P01"]);

function isConflict(error: { code?: string } | null): boolean {
  return Boolean(error?.code && CONFLICT_CODES.has(error.code));
}

function toDto(row: {
  id: string;
  start_at: string;
  end_at: string;
  status: string;
  location_id: string;
}): BookingDTO {
  return {
    id: row.id,
    startAt: new Date(row.start_at).toISOString(),
    endAt: new Date(row.end_at).toISOString(),
    status: row.status as BookingDTO["status"],
    locationId: row.location_id,
  };
}

function single<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

async function loadService(admin: Admin, serviceId: string, doctorId: string) {
  const { data, error } = await admin
    .from("services")
    .select("id, name, duration_min, doctor_id, tenant_id")
    .eq("id", serviceId)
    .maybeSingle();
  if (error) throw error;
  if (!data || data.doctor_id !== doctorId) return null;
  return data;
}

async function loadLocation(admin: Admin, locationId: string, doctorId: string) {
  const { data, error } = await admin
    .from("locations")
    .select("id, name, address, map_url, doctor_id, tenant_id")
    .eq("id", locationId)
    .maybeSingle();
  if (error) throw error;
  if (!data || data.doctor_id !== doctorId) return null;
  return data;
}

async function upsertPatient(
  admin: Admin,
  input: { name: string; phone: string; email?: string },
): Promise<string> {
  const { data: existing, error: readError } = await admin
    .from("patients")
    .select("id")
    .eq("phone", input.phone)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (readError) throw readError;

  if (existing) {
    if (input.email) {
      await admin.from("patients").update({ email: input.email }).eq("id", existing.id);
    }
    return existing.id;
  }

  const { data, error } = await admin
    .from("patients")
    .insert({ name: input.name, phone: input.phone, email: input.email ?? null })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

async function insertReminderRows(
  admin: Admin,
  booking: { id: string; tenantId: string; startAt: Date },
): Promise<void> {
  await admin.from("reminders").insert([
    {
      tenant_id: booking.tenantId,
      booking_id: booking.id,
      channel: "confirmation",
      scheduled_at: new Date().toISOString(),
    },
    {
      tenant_id: booking.tenantId,
      booking_id: booking.id,
      channel: "email",
      scheduled_at: new Date(booking.startAt.getTime() - 24 * 60 * 60_000).toISOString(),
    },
  ]);
}

export async function createBooking(input: BookingRequest): Promise<BookingResult> {
  const admin = createAdminClient();
  const service = await loadService(admin, input.serviceId, input.doctorId);
  if (!service) {
    return { ok: false, error: { status: 400, message: "Unknown service for this doctor." } };
  }

  const location = await loadLocation(admin, input.locationId, input.doctorId);
  if (!location || location.tenant_id !== service.tenant_id) {
    return { ok: false, error: { status: 400, message: "Unknown location for this doctor." } };
  }

  const start = new Date(input.startAt);
  if (Number.isNaN(start.getTime())) {
    return { ok: false, error: { status: 400, message: "Choose a valid appointment time." } };
  }

  const phone = normalizeEgyptianPhone(input.patient.phone);
  if (!phone) {
    return {
      ok: false,
      error: { status: 400, message: "Enter a valid Egyptian mobile number." },
    };
  }

  const date = cairoDateOf(start);
  const availability = await getAvailability(input.doctorId, date, new Date(), service.id);
  if (!availability.ok) {
    return { ok: false, error: availability.error };
  }

  const slot: Slot | undefined = findSlot(
    availability.value.slots,
    start.toISOString(),
    input.locationId,
  );
  if (!slot) {
    return {
      ok: false,
      error: { status: 409, message: "This time is no longer available. Pick another slot." },
    };
  }

  const end = new Date(slot.endAt);
  const patientId = await upsertPatient(admin, {
    name: input.patient.name,
    phone,
    email: input.patient.email,
  });
  const manageToken = randomBytes(24).toString("base64url");

  const { data, error } = await admin
    .from("bookings")
    .insert({
      tenant_id: service.tenant_id,
      doctor_id: input.doctorId,
      location_id: input.locationId,
      service_id: input.serviceId,
      patient_id: patientId,
      patient_name: input.patient.name,
      phone,
      age: input.patient.age,
      start_at: slot.startAt,
      end_at: end.toISOString(),
      status: "confirmed",
      manage_token: manageToken,
    })
    .select("id, start_at, end_at, status, location_id")
    .single();

  if (error) {
    if (isConflict(error)) {
      return {
        ok: false,
        error: { status: 409, message: "This time was just taken. Pick another slot." },
      };
    }
    throw error;
  }

  await insertReminderRows(admin, {
    id: data.id,
    tenantId: service.tenant_id,
    startAt: start,
  }).catch((reminderError: unknown) => {
    console.error("Could not create reminder rows", reminderError);
  });

  const { sendBookingConfirmation } = await import("@/lib/email/booking-email");
  await sendBookingConfirmation(data.id).catch((emailError: unknown) => {
    console.error("Confirmation email failed", emailError);
  });

  return {
    ok: true,
    booking: toDto(data),
    manageToken,
  };
}

const DETAIL_SELECT =
  "id, status, start_at, end_at, manage_token, patient_name, phone, age, location_id, " +
  "doctors(name, phone), locations(name, address, map_url), services(name, duration_min), patients(email)";

type DoctorJoin = { name: string; phone: string | null };
type LocationJoin = { name: string; address: string; map_url: string | null };
type ServiceJoin = { name: string; duration_min: number };
type PatientJoin = { email: string | null };

type DetailRow = {
  id: string;
  status: BookingDetails["status"];
  start_at: string;
  end_at: string;
  manage_token: string;
  patient_name: string;
  phone: string;
  age: number;
  doctors: DoctorJoin | DoctorJoin[] | null;
  locations: LocationJoin | LocationJoin[] | null;
  services: ServiceJoin | ServiceJoin[] | null;
  patients: PatientJoin | PatientJoin[] | null;
};

function mapDetails(data: DetailRow): BookingDetails {
  const doctor = single(data.doctors);
  const location = single(data.locations);
  const service = single(data.services);
  const patient = single(data.patients);

  return {
    id: data.id,
    status: data.status,
    startAt: data.start_at,
    endAt: data.end_at,
    manageToken: data.manage_token,
    patientName: data.patient_name,
    phone: data.phone,
    age: data.age,
    patientEmail: patient?.email ?? null,
    doctorName: doctor?.name ?? "",
    doctorPhone: doctor?.phone ?? null,
    locationName: location?.name ?? "",
    locationAddress: location?.address ?? "",
    locationMapUrl: location?.map_url ?? null,
    serviceName: service?.name ?? "",
    durationMin: service?.duration_min ?? 30,
  };
}

export async function getBookingDetails(token: string): Promise<BookingDetails | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("bookings")
    .select(DETAIL_SELECT)
    .eq("manage_token", token)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return mapDetails(data as unknown as DetailRow);
}

export async function getBookingDetailsById(id: string): Promise<BookingDetails | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("bookings")
    .select(DETAIL_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return mapDetails(data as unknown as DetailRow);
}

export async function rescheduleBooking(
  token: string,
  startAt: string,
): Promise<BookingResult & { details?: BookingDetails }> {
  const admin = createAdminClient();
  const { data: booking, error: readError } = await admin
    .from("bookings")
    .select("id, tenant_id, doctor_id, location_id, service_id, start_at, status")
    .eq("manage_token", token)
    .maybeSingle();
  if (readError) throw readError;
  if (!booking) return { ok: false, error: { status: 404, message: "Booking not found." } };
  if (booking.status === "cancelled") {
    return { ok: false, error: { status: 409, message: "This booking is already cancelled." } };
  }
  if (booking.status === "blocked") {
    return { ok: false, error: { status: 409, message: "This booking cannot be changed." } };
  }

  const start = new Date(startAt);
  if (Number.isNaN(start.getTime())) {
    return { ok: false, error: { status: 400, message: "Choose a valid appointment time." } };
  }
  if (start.toISOString() === new Date(booking.start_at).toISOString()) {
    const details = await getBookingDetails(token);
    return {
      ok: true,
      booking: {
        id: booking.id,
        startAt: booking.start_at,
        endAt: details?.endAt ?? booking.start_at,
        status: "confirmed",
        locationId: booking.location_id,
      },
      manageToken: token,
      details: details ?? undefined,
    };
  }

  const date = cairoDateOf(start);
  const availability = await getAvailability(
    booking.doctor_id,
    date,
    new Date(),
    booking.service_id,
  );
  if (!availability.ok) return { ok: false, error: availability.error };

  const slot = findSlot(availability.value.slots, start.toISOString(), booking.location_id);
  if (!slot) {
    return {
      ok: false,
      error: { status: 409, message: "That time is not available. Pick another slot." },
    };
  }

  const { data, error } = await admin
    .from("bookings")
    .update({ start_at: slot.startAt, end_at: slot.endAt })
    .eq("id", booking.id)
    .eq("status", "confirmed")
    .select("id, start_at, end_at, status, location_id")
    .single();

  if (error) {
    if (isConflict(error)) {
      return {
        ok: false,
        error: { status: 409, message: "That time was just taken. Pick another slot." },
      };
    }
    throw error;
  }

  await admin
    .from("reminders")
    .update({ scheduled_at: new Date(start.getTime() - 24 * 60 * 60_000).toISOString() })
    .eq("booking_id", booking.id)
    .eq("channel", "email")
    .is("sent_at", null);

  return {
    ok: true,
    booking: toDto(data),
    manageToken: token,
    details: (await getBookingDetails(token)) ?? undefined,
  };
}

export async function cancelBooking(token: string): Promise<BookingResult> {
  const admin = createAdminClient();
  const { data: booking, error: readError } = await admin
    .from("bookings")
    .select("id, start_at, end_at, status, location_id")
    .eq("manage_token", token)
    .maybeSingle();
  if (readError) throw readError;
  if (!booking) return { ok: false, error: { status: 404, message: "Booking not found." } };

  if (booking.status === "cancelled") {
    return { ok: true, booking: toDto(booking), manageToken: token };
  }

  const { data, error } = await admin
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", booking.id)
    .neq("status", "cancelled")
    .select("id, start_at, end_at, status, location_id")
    .single();
  if (error) throw error;

  return { ok: true, booking: toDto(data), manageToken: token };
}
