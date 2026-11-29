/** Day helpers for the dashboard. All clinic days are Africa/Cairo days. */

export const CLINIC_TIME_ZONE = "Africa/Cairo";

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The calendar day (YYYY-MM-DD) that `now` falls on in the clinic time zone. */
export function todayIn(now: Date, timeZone = CLINIC_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** A valid `?date=` value, or today in the clinic time zone. */
export function parseDay(value: string | undefined, now: Date): string {
  if (value && DAY_PATTERN.test(value)) {
    const parsed = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value) {
      return value;
    }
  }
  return todayIn(now);
}

export function shiftDay(day: string, delta: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

function offsetMs(at: number, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(at))
      .map((part) => [part.type, part.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return asUtc - Math.floor(at / 1000) * 1000;
}

/** The UTC instant of wall-clock `time` (HH:MM) on `day` in the clinic time zone (DST-aware). */
export function atClinicTime(day: string, time: string, timeZone = CLINIC_TIME_ZONE): Date {
  const guess = Date.parse(`${day}T${time}:00Z`);
  const first = guess - offsetMs(guess, timeZone);
  return new Date(guess - offsetMs(first, timeZone));
}

/** The UTC instant at which `day` starts in the clinic time zone (DST-aware). */
export function startOfDay(day: string, timeZone = CLINIC_TIME_ZONE): Date {
  return atClinicTime(day, "00:00", timeZone);
}

/** Half-open UTC range [from, to) covering one clinic day. */
export function dayRange(day: string, timeZone = CLINIC_TIME_ZONE) {
  return {
    from: startOfDay(day, timeZone).toISOString(),
    to: startOfDay(shiftDay(day, 1), timeZone).toISOString(),
  };
}

export function formatTime(iso: string, timeZone = CLINIC_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

export function formatDayLabel(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${day}T12:00:00Z`));
}
