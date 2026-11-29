"use server";

import { randomBytes } from "node:crypto";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import type { BookingStatus } from "@/features/booking/core/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { patientSchema } from "@/server/api/schemas";

import { dayRange, shiftDay } from "./day";
import { addDemoBooking, demoDayWithAdds } from "./demo-store";
import { getViewer } from "./queries";
import { type BusyBooking, canAddWalkIn, canBlockFor, planInterval } from "./schedule";
import type { Viewer } from "./types";

export type ActionResult = { ok: true } | { ok: false; error: string };

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const locationId = z.string().min(1);

const walkInSchema = z.object({ day, locationId, time, patient: patientSchema });
const blockSchema = z.object({ day, locationId, from: time, to: time });

const LABELS: Record<string, string> = {
  "patient.name": "Name",
  "patient.phone": "Phone",
  "patient.age": "Age",
  time: "Time",
  from: "From",
  to: "To",
};

function invalid(error: z.ZodError): ActionResult {
  const path = error.issues[0]?.path.join(".") ?? "";
  return { ok: false, error: `${LABELS[path] ?? "A field"} is not valid.` };
}

const denied: ActionResult = { ok: false, error: "Your role cannot do this." };

/** Everything a new row needs, derived on the server from the chosen location. */
type Target = {
  tenantId: string;
  doctorId: string;
  locationId: string;
  locationName: string;
  serviceId: string;
  serviceName: string;
  durationMin: number;
  existing: BusyBooking[];
};

async function resolveTarget(
  viewer: Viewer,
  demo: boolean,
  dayValue: string,
  id: string,
): Promise<Target | null> {
  if (demo) {
    const data = demoDayWithAdds(dayValue);
    const location = data.locations.find((candidate) => candidate.id === id);
    if (!location) return null;
    return {
      tenantId: viewer.tenantId,
      doctorId: location.doctorId,
      locationId: location.id,
      locationName: location.name,
      serviceId: "svc-demo",
      serviceName: "Consultation",
      durationMin: 30,
      existing: data.bookings.filter((booking) => booking.doctorId === location.doctorId),
    };
  }

  const supabase = await createClient();
  const { data: location } = await supabase
    .from("locations")
    .select("id, name, doctor_id")
    .eq("tenant_id", viewer.tenantId)
    .eq("id", id)
    .maybeSingle();
  if (!location) return null;

  const doctorId = location.doctor_id as string;
  // A day either side catches bookings that cross midnight.
  const from = dayRange(shiftDay(dayValue, -1)).from;
  const to = dayRange(shiftDay(dayValue, 1)).to;

  const [serviceRes, bookingsRes] = await Promise.all([
    supabase
      .from("services")
      .select("id, name, duration_min")
      .eq("tenant_id", viewer.tenantId)
      .eq("doctor_id", doctorId)
      .order("is_default", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("bookings")
      .select("start_at, end_at, status")
      .eq("tenant_id", viewer.tenantId)
      .eq("doctor_id", doctorId)
      .gte("start_at", from)
      .lt("start_at", to),
  ]);
  if (bookingsRes.error) throw bookingsRes.error;
  const service = serviceRes.data;
  if (!service) return null;

  return {
    tenantId: viewer.tenantId,
    doctorId,
    locationId: location.id as string,
    locationName: location.name as string,
    serviceId: service.id as string,
    serviceName: service.name as string,
    durationMin: service.duration_min as number,
    existing: (bookingsRes.data ?? []).map((row) => ({
      startAt: row.start_at as string,
      endAt: row.end_at as string,
      status: row.status as BookingStatus,
    })),
  };
}

type NewRow = {
  startAt: string;
  endAt: string;
  status: BookingStatus;
  patientName: string;
  phone: string;
  age: number;
};

async function persist(
  demo: boolean,
  dayValue: string,
  target: Target,
  row: NewRow,
): Promise<ActionResult> {
  if (demo) {
    addDemoBooking(dayValue, {
      id: `demo-${randomBytes(6).toString("hex")}`,
      doctorId: target.doctorId,
      locationId: target.locationId,
      locationName: target.locationName,
      serviceName: target.serviceName,
      ...row,
    });
  } else {
    // RLS has no staff INSERT policy on bookings yet, so the write uses the
    // service role. Tenant, doctor, location and service were all derived above
    // through the viewer's RLS-scoped client, never taken from the browser.
    let admin;
    try {
      admin = createAdminClient();
    } catch {
      return { ok: false, error: "Saving is not configured on this server yet." };
    }
    const { error } = await admin.from("bookings").insert({
      tenant_id: target.tenantId,
      doctor_id: target.doctorId,
      location_id: target.locationId,
      service_id: target.serviceId,
      patient_name: row.patientName,
      phone: row.phone,
      age: row.age,
      start_at: row.startAt,
      end_at: row.endAt,
      status: row.status,
      manage_token: randomBytes(24).toString("base64url"),
    });
    if (error?.code === "23505") {
      return { ok: false, error: "That time was just taken. Pick another time." };
    }
    if (error) throw error;
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

async function signedIn() {
  const result = await getViewer();
  return result.kind === "ok" ? result : null;
}

/** Add a walk-in. It is stored exactly like an online booking. */
export async function addWalkIn(input: unknown): Promise<ActionResult> {
  const parsed = walkInSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const session = await signedIn();
  if (!session) return { ok: false, error: "Please sign in again." };
  if (!canAddWalkIn(session.viewer)) return denied;

  const { day: dayValue, locationId: id, time: from, patient } = parsed.data;
  const target = await resolveTarget(session.viewer, session.demo, dayValue, id);
  if (!target) return { ok: false, error: "That location was not found." };

  const plan = planInterval({
    day: dayValue,
    from,
    durationMin: target.durationMin,
    existing: target.existing,
  });
  if (!plan.ok) return plan;

  return persist(session.demo, dayValue, target, {
    startAt: plan.startAt,
    endAt: plan.endAt,
    status: "confirmed",
    patientName: patient.name,
    phone: patient.phone,
    age: patient.age,
  });
}

/** Block a time range so it cannot be booked. */
export async function blockSlot(input: unknown): Promise<ActionResult> {
  const parsed = blockSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const session = await signedIn();
  if (!session) return { ok: false, error: "Please sign in again." };

  const { day: dayValue, locationId: id, from, to } = parsed.data;
  const target = await resolveTarget(session.viewer, session.demo, dayValue, id);
  if (!target) return { ok: false, error: "That location was not found." };
  if (!canBlockFor(session.viewer, target.doctorId)) return denied;

  const plan = planInterval({ day: dayValue, from, to, existing: target.existing });
  if (!plan.ok) return plan;

  return persist(session.demo, dayValue, target, {
    startAt: plan.startAt,
    endAt: plan.endAt,
    status: "blocked",
    patientName: "Blocked",
    phone: "-",
    age: 0,
  });
}
