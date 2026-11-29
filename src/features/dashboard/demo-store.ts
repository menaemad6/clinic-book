import { demoDay } from "./fixtures";
import type { DashboardBooking, DashboardDay } from "./types";

/**
 * Walk-ins and blocks added while Supabase keys are missing. Kept in memory on
 * the server (on globalThis so dev reloads keep it) and lost on restart.
 */
const store = ((globalThis as { __cbDemoAdds?: Map<string, DashboardBooking[]> }).__cbDemoAdds ??=
  new Map());

export function addDemoBooking(day: string, booking: DashboardBooking): void {
  store.set(day, [...(store.get(day) ?? []), booking]);
}

export function demoDayWithAdds(day: string): DashboardDay {
  const base = demoDay(day);
  return { ...base, bookings: [...base.bookings, ...(store.get(day) ?? [])] };
}

export function clearDemoAdds(): void {
  store.clear();
}
