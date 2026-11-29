export const CLINIC_TIME_ZONE = "Africa/Cairo";
export const BOOKING_WINDOW_DAYS = 30;

type DateParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

function partsIn(instant: Date, timeZone = CLINIC_TIME_ZONE): DateParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);

  const values: Record<string, string> = {};
  for (const part of parts) values[part.type] = part.value;

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

export function parseDate(date: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`Invalid date: ${date}`);
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

export function weekdayOf(date: string): number {
  const { year, month, day } = parseDate(date);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Wall-clock time in Cairo -> the correct UTC instant, including DST. */
export function cairoTimeToUtc(date: string, time: string): Date {
  const { year, month, day } = parseDate(date);
  const match = /^(\d{2}):(\d{2})/.exec(time);
  if (!match) throw new Error(`Invalid time: ${time}`);

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const wallClock = Date.UTC(year, month - 1, day, hour, minute, 0);
  let guess = wallClock;

  for (let i = 0; i < 3; i += 1) {
    const local = partsIn(new Date(guess));
    const asUtc = Date.UTC(
      local.year,
      local.month - 1,
      local.day,
      local.hour,
      local.minute,
      local.second,
    );
    const correction = wallClock - asUtc;
    if (correction === 0) break;
    guess += correction;
  }

  return new Date(guess);
}

/** The Cairo calendar date for an instant, as YYYY-MM-DD. */
export function cairoDateOf(instant: Date): string {
  const { year, month, day } = partsIn(instant);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDays(date: string, days: number): string {
  const { year, month, day } = parseDate(date);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-${String(
    next.getUTCDate(),
  ).padStart(2, "0")}`;
}

export function isWithinBookingWindow(date: string, now: Date, days = BOOKING_WINDOW_DAYS): boolean {
  const today = cairoDateOf(now);
  if (date < today) return false;
  return date <= addDays(today, days);
}

export function cairoDateTimeLabel(instant: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: CLINIC_TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(typeof instant === "string" ? new Date(instant) : instant);
}
