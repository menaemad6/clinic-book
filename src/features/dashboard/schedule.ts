import type { BookingStatus } from "@/features/booking/core/types";

import { atClinicTime } from "./day";
import type { StaffRole, Viewer } from "./types";

export type Interval = { startAt: string; endAt: string };
export type BusyBooking = Interval & { status: BookingStatus };

export type PlanResult = ({ ok: true } & Interval) | { ok: false; error: string };

const WALK_IN_ROLES: readonly StaffRole[] = ["owner", "manager", "receptionist"];

/** Walk-ins are added by front-desk staff, not by doctors. */
export function canAddWalkIn(viewer: Viewer): boolean {
  return WALK_IN_ROLES.includes(viewer.role);
}

/** Staff can block any doctor's time; a doctor can block only their own. */
export function canBlockFor(viewer: Viewer, doctorId: string | null): boolean {
  if (viewer.role !== "doctor") return true;
  return viewer.doctorId !== null && viewer.doctorId === doctorId;
}

export function overlaps(a: Interval, b: Interval): boolean {
  return Date.parse(a.startAt) < Date.parse(b.endAt) && Date.parse(b.startAt) < Date.parse(a.endAt);
}

type PlanInput = {
  day: string;
  from: string;
  /** End time (HH:MM). Used for blocks. */
  to?: string;
  /** Length in minutes. Used for walk-ins (the service duration). */
  durationMin?: number;
  /** The doctor's other bookings and blocks around this day. */
  existing: BusyBooking[];
};

/**
 * Turn a clinic-time range into UTC and reject it when it overlaps anything the
 * doctor already has. Cancelled bookings free their slot, so they are ignored.
 */
export function planInterval({ day, from, to, durationMin = 30, existing }: PlanInput): PlanResult {
  const start = atClinicTime(day, from);
  const end = to ? atClinicTime(day, to) : new Date(start.getTime() + durationMin * 60_000);
  if (end <= start) return { ok: false, error: "End time must be after start time." };

  const interval = { startAt: start.toISOString(), endAt: end.toISOString() };
  const clash = existing.some(
    (booking) => booking.status !== "cancelled" && overlaps(booking, interval),
  );
  if (clash) return { ok: false, error: "This time overlaps another booking or block." };

  return { ok: true, ...interval };
}
