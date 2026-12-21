import { countUpcomingConfirmed, getDashboardRange } from "@/features/dashboard/queries";
import type { Viewer } from "@/features/dashboard/types";

import { buildAnalytics, type Analytics } from "./aggregate";
import { monthOf, spanOf, weekOf, type DayRange } from "./range";

/**
 * Read once for the selected range plus this week and this month, then
 * aggregate in memory. Scoping (tenant, and doctor for doctor-role users)
 * happens in the dashboard query and again in RLS.
 */
export async function getAnalytics(
  viewer: Viewer,
  range: DayRange,
  today: string,
  now: Date,
  demo: boolean,
): Promise<Analytics> {
  const span = spanOf([range, weekOf(today), monthOf(today)]);
  const [data, upcoming] = await Promise.all([
    getDashboardRange(viewer, span.from, span.to, demo),
    countUpcomingConfirmed(viewer, now, demo),
  ]);
  return buildAnalytics({
    bookings: data.bookings,
    doctors: data.doctors,
    locations: data.locations,
    range,
    today,
    upcoming,
  });
}
