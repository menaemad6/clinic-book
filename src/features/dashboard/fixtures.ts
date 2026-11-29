import { startOfDay } from "./day";
import type { DashboardBooking, DashboardDay, Viewer } from "./types";

/**
 * Typed demo data used only while Supabase keys are missing from `.env.local`.
 * Swap-out happens automatically in `queries.ts` once the keys exist.
 */
export const demoViewer: Viewer = {
  userId: "demo-user",
  tenantId: "demo-tenant",
  role: "manager",
  doctorId: null,
};

const at = (day: string, hour: number, minute = 0) =>
  new Date(startOfDay(day).getTime() + (hour * 60 + minute) * 60_000).toISOString();

export function demoDay(day: string): DashboardDay {
  const booking = (
    id: string,
    doctorId: string,
    locationId: string,
    locationName: string,
    hour: number,
    minute: number,
    patientName: string,
    status: DashboardBooking["status"] = "confirmed",
  ): DashboardBooking => ({
    id,
    doctorId,
    locationId,
    locationName,
    serviceName: "Consultation",
    patientName,
    phone: "01000000000",
    age: 30,
    startAt: at(day, hour, minute),
    endAt: at(day, hour, minute + 30),
    status,
  });

  return {
    doctors: [
      { id: "doc-1", name: "Dr. Demo One", specialty: "Dermatology" },
      { id: "doc-2", name: "Dr. Demo Two", specialty: "Pediatrics" },
    ],
    locations: [
      { id: "loc-1", name: "Downtown", doctorId: "doc-1" },
      { id: "loc-2", name: "Nasr City", doctorId: "doc-1" },
      { id: "loc-3", name: "Maadi", doctorId: "doc-2" },
    ],
    bookings: [
      booking("b-1", "doc-1", "loc-1", "Downtown", 10, 0, "Demo Patient A"),
      booking("b-2", "doc-1", "loc-1", "Downtown", 10, 30, "Demo Patient B", "cancelled"),
      booking("b-3", "doc-1", "loc-2", "Nasr City", 17, 0, "Demo Patient C"),
      booking("b-4", "doc-2", "loc-3", "Maadi", 11, 0, "Demo Patient D"),
      booking("b-5", "doc-2", "loc-3", "Maadi", 12, 0, "Blocked", "blocked"),
    ],
  };
}
