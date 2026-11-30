"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getOnboardingData } from "@/features/tenant/onboarding-data";
import { missingPublishRequirements } from "@/features/tenant/publish-readiness";

const name = z.string().trim().min(2).max(80);
const httpUrl = z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(2048)]);
const profile = z.object({
  name,
  specialty: name,
  bio: z.string().trim().max(500),
  photo: httpUrl,
});
const location = z.object({
  name,
  address: z.string().trim().min(2).max(250),
  map: httpUrl,
  phone: z.string().trim().max(40),
  id: z.union([z.literal(""), z.uuid()]),
});
const service = z.object({ name, duration: z.coerce.number().int().min(5).max(240) });
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const shift = z.object({ start: time, end: time }).refine(({ start, end }) => start < end);

export async function saveOnboarding(form: FormData) {
  const step = form.get("step");
  let next = step;
  let error = false;
  try {
    const data = await getOnboardingData();
    if (!data || data.tenant.status === "suspended") return;
    const { db, doctorId, tenantId } = data;
    const scope = { tenant_id: tenantId, doctor_id: doctorId };
    const input = Object.fromEntries(form);
    if (step === "profile") {
      const values = profile.parse(input);
      const fields = {
        name: values.name,
        specialty: values.specialty,
        bio: values.bio,
        photo_url: values.photo || null,
      };
      const result = data.doctor
        ? await db.from("doctors").update(fields).match({ id: doctorId, tenant_id: tenantId })
        : await db.from("doctors").insert({ id: doctorId, tenant_id: tenantId, ...fields });
      if (result.error) throw result.error;
      const owner = await db
        .from("users")
        .update({ doctor_id: doctorId })
        .match({ id: data.user.id, tenant_id: tenantId, role: "owner" });
      if (owner.error) throw owner.error;
      next = "locations";
    } else if (step === "locations" && data.doctor) {
      const values = location.parse(input);
      const existing = data.locations.find(({ id }) => id === values.id);
      if (values.id && !existing) throw Error("Unknown location");
      const fields = {
        name: values.name,
        address: values.address,
        map_url: values.map || null,
        phone: values.phone || null,
      };
      const result = existing
        ? await db
            .from("locations")
            .update(fields)
            .match({ ...scope, id: existing.id })
        : await db
            .from("locations")
            .insert({ ...scope, ...fields, is_default: data.locations.length === 0 });
      if (result.error) throw result.error;
    } else if (step === "service" && data.doctor) {
      const values = service.parse(input);
      const fields = { name: values.name, duration_min: values.duration, is_default: true };
      const result = data.service
        ? await db
            .from("services")
            .update(fields)
            .match({ ...scope, id: data.service.id })
        : await db.from("services").insert({ ...scope, ...fields });
      if (result.error) throw result.error;
      next = "hours";
    } else if (step === "hours" && data.doctor) {
      const shifts = Array.from({ length: 7 }, (_, weekday) => {
        if (form.get(`open-${weekday}`) !== "on") return null;
        const { start, end } = shift.parse({
          start: form.get(`start-${weekday}`),
          end: form.get(`end-${weekday}`),
        });
        return { ...scope, weekday, start_time: start, end_time: end };
      });
      const rows = shifts.flatMap((row, weekday) => {
        const existing = data.hours.find((hour) => hour.weekday === weekday);
        if (!row) return [];
        return [{ ...row, id: existing?.id ?? globalThis.crypto.randomUUID() }];
      });
      if (rows.length) {
        const saved = await db.from("working_hours").upsert(rows);
        if (saved.error) throw saved.error;
      }
      const closed = data.hours.filter((hour) => !shifts[hour.weekday]).map((hour) => hour.id);
      if (closed.length) {
        const removed = await db.from("working_hours").delete().match(scope).in("id", closed);
        if (removed.error) throw removed.error;
      }
      next = "publish";
    } else if (step === "publish") {
      const missing = missingPublishRequirements(
        data.doctor,
        data.locations.length,
        Number(!!data.service),
        data.hours.length,
      );
      if (missing.length) throw Error("Setup incomplete");
      const result = await db
        .from("tenants")
        .update({ status: "active" })
        .eq("id", tenantId)
        .eq("status", "pending");
      if (result.error) throw result.error;
    }
  } catch {
    error = true;
  }
  revalidatePath("/onboarding");
  if (form.get("redirect") === "0" && !error) return;
  redirect(
    `/onboarding?step=${encodeURIComponent(String(error ? step : next))}${error ? "&error=1" : ""}`,
  );
}
