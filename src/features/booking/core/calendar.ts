export type CalendarBookingStatus = "confirmed" | "cancelled";

export type CalendarBooking = {
  id: string;
  status: CalendarBookingStatus;
  startAt: string;
  endAt: string;
  doctorName: string;
  locationName: string;
  locationAddress: string;
  serviceName: string;
};

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n|\r/g, "\\n");
}

function toUtcIcs(value: string, field: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid ${field}`);
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const limit = 75;
  if (encoder.encode(line).length <= limit) return line;
  const parts: string[] = [];
  let current = "";
  let currentBytes = 0;
  const maxFirst = limit;
  const maxContinuation = limit - 1;
  for (const char of Array.from(line)) {
    const bytes = encoder.encode(char).length;
    const max = parts.length === 0 ? maxFirst : maxContinuation;
    if (currentBytes + bytes > max && current.length > 0) {
      parts.push(current);
      current = "";
      currentBytes = 0;
    }
    current += char;
    currentBytes += bytes;
  }
  if (current.length > 0) parts.push(current);
  return parts.join("\r\n ");
}

/** Returns an RFC 5545 VCALENDAR containing only approved booking metadata. */
export function createBookingCalendar(booking: CalendarBooking, now: Date = new Date()): string {
  const dtstamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Klinic//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(booking.id)}@klinic.website`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${toUtcIcs(booking.startAt, "startAt")}`,
    `DTEND:${toUtcIcs(booking.endAt, "endAt")}`,
    `SUMMARY:${escapeIcsText(booking.serviceName)}`,
    `DESCRIPTION:${escapeIcsText(`Doctor: ${booking.doctorName}`)}`,
    `LOCATION:${escapeIcsText(`${booking.locationName}, ${booking.locationAddress}`)}`,
    `STATUS:${booking.status.toUpperCase()}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
