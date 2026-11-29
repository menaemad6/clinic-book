import { z } from "zod";

/** Validation for the settings forms. Mirrors the onboarding fields (spec 01). */

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) => text(max).transform((value) => (value === "" ? null : value));
const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || z.url().safeParse(value).success, "Enter a full link")
  .transform((value) => (value === "" ? null : value));

export const profileSchema = z.object({
  name: text(120).min(2, "Enter the doctor's name"),
  specialty: text(120).min(2, "Enter a specialty"),
  bio: optional(1000),
  photoUrl: optionalUrl,
  phone: optional(30),
});

export const serviceSchema = z.object({
  name: text(80).min(2, "Enter a visit type"),
  durationMin: z.coerce
    .number({ error: "Enter a duration" })
    .int("Use whole minutes")
    .min(5, "At least 5 minutes")
    .max(240, "At most 240 minutes"),
});

export const locationSchema = z.object({
  name: text(80).min(2, "Enter a location name"),
  address: text(200).min(4, "Enter the address"),
  mapUrl: optionalUrl,
  phone: optional(30),
  isDefault: z.boolean(),
});

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export type DayHours = { weekday: number; startTime: string; endTime: string };

/**
 * Reads the weekly schedule from the hours form. A day is open when `open-<n>` is
 * set; it then needs `start-<n>` < `end-<n>`. Returns the open days or field errors.
 */
export function parseHours(
  form: FormData,
): { ok: true; hours: DayHours[] } | { ok: false; errors: Record<string, string> } {
  const hours: DayHours[] = [];
  const errors: Record<string, string> = {};

  WEEKDAYS.forEach((label, weekday) => {
    if (!form.get(`open-${weekday}`)) return;
    const startTime = String(form.get(`start-${weekday}`) ?? "");
    const endTime = String(form.get(`end-${weekday}`) ?? "");
    if (!TIME.test(startTime) || !TIME.test(endTime)) {
      errors[label] = `${label}: enter a start and end time`;
    } else if (endTime <= startTime) {
      errors[label] = `${label}: end time must be after start time`;
    } else {
      hours.push({ weekday, startTime, endTime });
    }
  });

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  if (hours.length === 0) return { ok: false, errors: { form: "Open at least one day" } };
  return { ok: true, hours };
}

/** Why a location cannot be deleted, or null when it can (spec 01 edge cases). */
export function locationDeleteBlocker(input: {
  locationCount: number;
  futureBookings: number;
}): string | null {
  if (input.locationCount <= 1) {
    return "You need at least one location. Add another before deleting this one.";
  }
  if (input.futureBookings > 0) {
    return `This location has ${input.futureBookings} upcoming booking${
      input.futureBookings === 1 ? "" : "s"
    }. Move or cancel them first.`;
  }
  return null;
}

/** Flattens zod issues into `{ field: message }` for the form. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
