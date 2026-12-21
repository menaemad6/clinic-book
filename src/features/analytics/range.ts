/** Date ranges for the analytics page. Every day here is an Africa/Cairo clinic day. */

import { dayRange, shiftDay } from "@/features/dashboard/day";

export type RangePreset = "month" | "30d" | "custom";

/** An inclusive range of clinic days, both YYYY-MM-DD. */
export type DayRange = { from: string; to: string };

export type AnalyticsRange = DayRange & { preset: RangePreset };

/** The longest range the page or the export will read, in days. */
export const MAX_RANGE_DAYS = 366;

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar day written as YYYY-MM-DD. */
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !DAY_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Whole days from `from` to `to`; 0 when they are the same day. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** Monday to Sunday week that contains `day`. */
export function weekOf(day: string): DayRange {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  const from = shiftDay(day, -((weekday + 6) % 7));
  return { from, to: shiftDay(from, 6) };
}

/** First to last day of the month that contains `day`. */
export function monthOf(day: string): DayRange {
  const from = `${day.slice(0, 7)}-01`;
  const next = new Date(`${from}T00:00:00Z`);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return { from, to: shiftDay(next.toISOString().slice(0, 10), -1) };
}

/** Put the days in order and keep at most MAX_RANGE_DAYS, counting back from `to`. */
export function normalizeRange(from: string, to: string): DayRange {
  const [start, end] = from <= to ? [from, to] : [to, from];
  if (daysBetween(start, end) + 1 > MAX_RANGE_DAYS) {
    return { from: shiftDay(end, -(MAX_RANGE_DAYS - 1)), to: end };
  }
  return { from: start, to: end };
}

type RangeParams = { range?: string; from?: string; to?: string };

/**
 * The range asked for in the page's query string. "This month" is the default;
 * a custom range with a missing or invalid day falls back to it.
 */
export function resolveRange(params: RangeParams, today: string): AnalyticsRange {
  if (params.range === "30d") return { preset: "30d", from: shiftDay(today, -29), to: today };
  if (params.range === "custom" && isDay(params.from) && isDay(params.to)) {
    return { preset: "custom", ...normalizeRange(params.from, params.to) };
  }
  return { preset: "month", ...monthOf(today) };
}

/** Half-open UTC instants [from, to) covering an inclusive range of clinic days. */
export function utcBounds(range: DayRange) {
  return { from: dayRange(range.from).from, to: dayRange(range.to).to };
}

/** The smallest range that covers every range given. */
export function spanOf(ranges: DayRange[]): DayRange {
  return {
    from: ranges.map((range) => range.from).reduce((a, b) => (a < b ? a : b)),
    to: ranges.map((range) => range.to).reduce((a, b) => (a > b ? a : b)),
  };
}

export function analyticsHref(range: { preset: RangePreset; from?: string; to?: string }): string {
  if (range.preset === "month") return "/dashboard/analytics";
  const params = new URLSearchParams({ range: range.preset });
  if (range.preset === "custom" && range.from && range.to) {
    params.set("from", range.from);
    params.set("to", range.to);
  }
  return `/dashboard/analytics?${params.toString()}`;
}
