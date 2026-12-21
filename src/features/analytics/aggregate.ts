/**
 * Pure analytics over dashboard bookings. No dates are read from the clock:
 * callers pass `today` (a clinic day) and `now`.
 *
 * Definitions (also in docs/specs/03-dashboard-and-reminders.md):
 * - A "booking" is any row that is not `blocked` (confirmed or cancelled),
 *   the same count as "Appointments" on the day view.
 * - Cancellation rate = cancelled / (confirmed + cancelled) in the range.
 *   Blocked time is never counted. No bookings means no rate.
 * - Upcoming = confirmed bookings starting at or after `now`.
 */

import { todayIn } from "@/features/dashboard/day";
import type { DashboardBooking } from "@/features/dashboard/types";

import { monthOf, weekOf, type DayRange } from "./range";

export type CountedBooking = Pick<
  DashboardBooking,
  "doctorId" | "locationId" | "startAt" | "status"
>;

export type CancellationRate = {
  cancelled: number;
  total: number;
  /** Between 0 and 1, or null when there are no bookings in the range. */
  rate: number | null;
};

export type BreakdownRow = {
  id: string;
  name: string;
  count: number;
  /** Share of all bookings in the breakdown, 0 to 1. */
  share: number;
};

export type Analytics = {
  today: number;
  week: number;
  month: number;
  upcoming: number;
  rangeTotal: number;
  cancellation: CancellationRate;
  byDoctor: BreakdownRow[];
  byLocation: BreakdownRow[];
};

export function isBooking(booking: Pick<DashboardBooking, "status">): boolean {
  return booking.status !== "blocked";
}

/** The clinic day a booking starts on. */
export function clinicDayOf(booking: Pick<DashboardBooking, "startAt">): string {
  return todayIn(new Date(booking.startAt));
}

export function inRange<T extends Pick<DashboardBooking, "startAt">>(
  bookings: T[],
  range: DayRange,
): T[] {
  return bookings.filter((booking) => {
    const day = clinicDayOf(booking);
    return day >= range.from && day <= range.to;
  });
}

export function countBookings(bookings: CountedBooking[], range: DayRange): number {
  return inRange(bookings, range).filter(isBooking).length;
}

export function cancellationRate(bookings: CountedBooking[]): CancellationRate {
  const counted = bookings.filter(isBooking);
  const cancelled = counted.filter((booking) => booking.status === "cancelled").length;
  return {
    cancelled,
    total: counted.length,
    rate: counted.length === 0 ? null : cancelled / counted.length,
  };
}

export function upcomingConfirmed(bookings: CountedBooking[], now: Date): number {
  const at = now.getTime();
  return bookings.filter(
    (booking) => booking.status === "confirmed" && Date.parse(booking.startAt) >= at,
  ).length;
}

/**
 * Bookings per item (doctor or location), blocked time excluded. Every item is
 * listed, with 0 when it has no bookings; busiest first, then by name.
 */
export function breakdown(
  bookings: CountedBooking[],
  items: { id: string; name: string }[],
  key: "doctorId" | "locationId",
): BreakdownRow[] {
  const counts = new Map<string, number>();
  for (const booking of bookings) {
    if (!isBooking(booking)) continue;
    counts.set(booking[key], (counts.get(booking[key]) ?? 0) + 1);
  }
  const total = items.reduce((sum, item) => sum + (counts.get(item.id) ?? 0), 0);

  return items
    .map((item) => {
      const count = counts.get(item.id) ?? 0;
      return { id: item.id, name: item.name, count, share: total === 0 ? 0 : count / total };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

type BuildInput = {
  bookings: CountedBooking[];
  doctors: { id: string; name: string }[];
  locations: { id: string; name: string }[];
  range: DayRange;
  today: string;
  upcoming: number;
};

/** Every number on the analytics page from one list of bookings. */
export function buildAnalytics({
  bookings,
  doctors,
  locations,
  range,
  today,
  upcoming,
}: BuildInput): Analytics {
  const selected = inRange(bookings, range);
  return {
    today: countBookings(bookings, { from: today, to: today }),
    week: countBookings(bookings, weekOf(today)),
    month: countBookings(bookings, monthOf(today)),
    upcoming,
    rangeTotal: selected.filter(isBooking).length,
    cancellation: cancellationRate(selected),
    byDoctor: breakdown(selected, doctors, "doctorId"),
    byLocation: breakdown(selected, locations, "locationId"),
  };
}

export function formatRate(rate: number | null): string {
  return rate === null ? "—" : `${Math.round(rate * 1000) / 10}%`;
}
