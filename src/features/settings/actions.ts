"use server";

import { revalidatePath } from "next/cache";

import { getViewer } from "@/features/dashboard/queries";
import type { Viewer } from "@/features/dashboard/types";
import { createClient } from "@/lib/supabase/server";

import { canEditSettings } from "./queries";
import {
  fieldErrors,
  locationDeleteBlocker,
  locationSchema,
  parseHours,
  profileSchema,
  serviceSchema,
} from "./schemas";
import type { ActionState } from "./types";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Ctx = { viewer: Viewer; supabase: Supabase };

const fail = (message: string, errors?: Record<string, string>): ActionState => ({
  status: "error",
  message,
  errors,
});
const SAVED: ActionState = { status: "saved", message: "Saved" };

/**
 * Resolves the signed-in owner/manager and checks the doctor belongs to their clinic.
 * `tenant_id` always comes from the session, never from the form.
 */
async function authorize(doctorId: string): Promise<Ctx | ActionState> {
  const result = await getViewer();
  if (result.kind !== "ok") return fail("Your session has ended. Sign in again.");
  if (result.demo) return fail("Demo mode: saving is off until Supabase keys are set.");
  if (!canEditSettings(result.viewer)) return fail("Only owners and managers can change settings.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("doctors")
    .select("id")
    .eq("id", doctorId)
    .eq("tenant_id", result.viewer.tenantId)
    .maybeSingle();
  if (error || !data) return fail("Doctor not found in your clinic.");
  return { viewer: result.viewer, supabase };
}

const isCtx = (value: Ctx | ActionState): value is Ctx => "supabase" in value;

function done(error: { message: string } | null): ActionState {
  if (error) return fail("Could not save. Try again.");
  revalidatePath("/dashboard/settings");
  return SAVED;
}

export async function saveProfile(doctorId: string, _: ActionState, form: FormData) {
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Check the highlighted fields.", fieldErrors(parsed.error));
  const ctx = await authorize(doctorId);
  if (!isCtx(ctx)) return ctx;

  const { name, specialty, bio, photoUrl, phone } = parsed.data;
  const { error } = await ctx.supabase
    .from("doctors")
    .update({ name, specialty, bio, photo_url: photoUrl, phone })
    .eq("id", doctorId)
    .eq("tenant_id", ctx.viewer.tenantId);
  return done(error);
}

export async function saveService(
  doctorId: string,
  serviceId: string | null,
  _: ActionState,
  form: FormData,
) {
  const parsed = serviceSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Check the highlighted fields.", fieldErrors(parsed.error));
  const ctx = await authorize(doctorId);
  if (!isCtx(ctx)) return ctx;

  const row = { name: parsed.data.name, duration_min: parsed.data.durationMin };
  const { error } = serviceId
    ? await ctx.supabase
        .from("services")
        .update(row)
        .eq("id", serviceId)
        .eq("doctor_id", doctorId)
        .eq("tenant_id", ctx.viewer.tenantId)
    : await ctx.supabase.from("services").insert({
        ...row,
        tenant_id: ctx.viewer.tenantId,
        doctor_id: doctorId,
        is_default: true,
      });
  return done(error);
}

export async function saveLocation(
  doctorId: string,
  locationId: string | null,
  _: ActionState,
  form: FormData,
) {
  const parsed = locationSchema.safeParse({
    ...Object.fromEntries(form),
    isDefault: form.get("isDefault") === "on",
  });
  if (!parsed.success) return fail("Check the highlighted fields.", fieldErrors(parsed.error));
  const ctx = await authorize(doctorId);
  if (!isCtx(ctx)) return ctx;
  const { supabase, viewer } = ctx;

  const { count } = await supabase
    .from("locations")
    .select("id", { count: "exact", head: true })
    .eq("doctor_id", doctorId)
    .eq("tenant_id", viewer.tenantId);
  // The first location is always the default.
  const isDefault = parsed.data.isDefault || (!locationId && !count);

  // Keep exactly one default per doctor.
  if (isDefault) {
    const { error } = await supabase
      .from("locations")
      .update({ is_default: false })
      .eq("doctor_id", doctorId)
      .eq("tenant_id", viewer.tenantId);
    if (error) return done(error);
  }

  const { name, address, mapUrl, phone } = parsed.data;
  const row = { name, address, map_url: mapUrl, phone, ...(isDefault ? { is_default: true } : {}) };
  const { error } = locationId
    ? await supabase
        .from("locations")
        .update(row)
        .eq("id", locationId)
        .eq("doctor_id", doctorId)
        .eq("tenant_id", viewer.tenantId)
    : await supabase
        .from("locations")
        .insert({ ...row, tenant_id: viewer.tenantId, doctor_id: doctorId });
  return done(error);
}

export async function deleteLocation(doctorId: string, locationId: string) {
  const ctx = await authorize(doctorId);
  if (!isCtx(ctx)) return ctx;
  const { supabase, viewer } = ctx;

  const [locations, bookings] = await Promise.all([
    supabase
      .from("locations")
      .select("id, is_default")
      .eq("doctor_id", doctorId)
      .eq("tenant_id", viewer.tenantId)
      .order("created_at"),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("location_id", locationId)
      .eq("tenant_id", viewer.tenantId)
      .neq("status", "cancelled")
      .gte("start_at", new Date().toISOString()),
  ]);
  if (locations.error || bookings.error) return fail("Could not check this location. Try again.");

  const blocker = locationDeleteBlocker({
    locationCount: locations.data.length,
    futureBookings: bookings.count ?? 0,
  });
  if (blocker) return fail(blocker);

  const { error } = await supabase
    .from("locations")
    .delete()
    .eq("id", locationId)
    .eq("doctor_id", doctorId)
    .eq("tenant_id", viewer.tenantId);
  // bookings.location_id has no ON DELETE, so past bookings also keep a location alive.
  if (error?.code === "23503") {
    return fail("This location has past bookings, so it is kept for your records.");
  }
  if (error) return done(error);

  const removed = locations.data.find((row) => row.id === locationId);
  const next = locations.data.find((row) => row.id !== locationId);
  if (removed?.is_default && next) {
    await supabase.from("locations").update({ is_default: true }).eq("id", next.id);
  }
  return done(null);
}

export async function saveHours(doctorId: string, _: ActionState, form: FormData) {
  const parsed = parseHours(form);
  if (!parsed.ok) {
    return fail(parsed.errors.form ?? "Check the highlighted days.", parsed.errors);
  }
  const ctx = await authorize(doctorId);
  if (!isCtx(ctx)) return ctx;
  const { supabase, viewer } = ctx;

  // Replace the weekly schedule. The availability engine reads these rows, so
  // booking slots follow the new hours on the next request.
  const removed = await supabase
    .from("working_hours")
    .delete()
    .eq("doctor_id", doctorId)
    .eq("tenant_id", viewer.tenantId);
  if (removed.error) return done(removed.error);

  const { error } = await supabase.from("working_hours").insert(
    parsed.hours.map((day) => ({
      tenant_id: viewer.tenantId,
      doctor_id: doctorId,
      location_id: null,
      weekday: day.weekday,
      start_time: day.startTime,
      end_time: day.endTime,
    })),
  );
  return done(error);
}
