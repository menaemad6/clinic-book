/** CSV export of clinic bookings (RFC 4180 quoting, spreadsheet-formula guard). */

import { formatTime, todayIn } from "@/features/dashboard/day";
import type { DashboardBooking, DashboardDoctor } from "@/features/dashboard/types";

import type { DayRange } from "./range";

export const EXPORT_COLUMNS = [
  "Date",
  "Time",
  "Patient name",
  "Phone",
  "Age",
  "Doctor",
  "Service",
  "Location",
  "Status",
] as const;

/** Cells a spreadsheet would run as a formula (OWASP CSV injection). */
const FORMULA_START = /^[=+\-@\t\r]/;
const NEEDS_QUOTES = /[",\r\n]/;

export function csvCell(value: string | number): string {
  let text = String(value);
  if (FORMULA_START.test(text)) text = `'${text}`;
  return NEEDS_QUOTES.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/** One row per booking, oldest first. Blocked time is not a booking and is left out. */
export function bookingsToCsv(bookings: DashboardBooking[], doctors: DashboardDoctor[]): string {
  const doctorName = new Map(doctors.map((doctor) => [doctor.id, doctor.name]));
  const rows = bookings
    .filter((booking) => booking.status !== "blocked")
    .sort((a, b) => a.startAt.localeCompare(b.startAt))
    .map((booking) => [
      todayIn(new Date(booking.startAt)),
      formatTime(booking.startAt),
      booking.patientName,
      booking.phone,
      booking.age,
      doctorName.get(booking.doctorId) ?? "",
      booking.serviceName,
      booking.locationName,
      booking.status,
    ]);
  return toCsv([[...EXPORT_COLUMNS], ...rows]);
}

export function exportFilename(range: DayRange): string {
  return `klinic-bookings-${range.from}-to-${range.to}.csv`;
}
