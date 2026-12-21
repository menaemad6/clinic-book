import { describe, expect, it } from "vitest";

import { createBookingCalendar, type CalendarBooking } from "@/features/booking/core/calendar";

const base: CalendarBooking = {
  id: "booking-123",
  status: "confirmed",
  startAt: "2026-12-21T09:00:00.000Z",
  endAt: "2026-12-21T09:30:00.000Z",
  doctorName: "Dr. Ahmed Hassan",
  locationName: "Downtown Clinic",
  locationAddress: "12 Tahrir St, Cairo",
  serviceName: "Consultation",
};

describe("createBookingCalendar", () => {
  it("builds a valid confirmed VEVENT with only calendar fields", () => {
    const ics = createBookingCalendar(base, new Date("2026-12-20T12:00:00.000Z"));
    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("BEGIN:VEVENT\r\n");
    expect(ics).toContain("UID:booking-123@klinic.website\r\n");
    expect(ics).toContain("DTSTAMP:20261220T120000Z\r\n");
    expect(ics).toContain("DTSTART:20261221T090000Z\r\n");
    expect(ics).toContain("DTEND:20261221T093000Z\r\n");
    expect(ics).toContain("SUMMARY:Consultation\r\n");
    expect(ics).toContain("DESCRIPTION:Doctor: Dr. Ahmed Hassan\r\n");
    expect(ics).toContain("LOCATION:Downtown Clinic\\, 12 Tahrir St\\, Cairo\r\n");
    expect(ics).toContain("STATUS:CONFIRMED\r\n");
    expect(ics).not.toMatch(/patient|phone|age|email/i);
  });

  it("escapes text and supports cancelled status", () => {
    const ics = createBookingCalendar(
      {
        ...base,
        status: "cancelled",
        serviceName: "Visit; follow-up",
        doctorName: "Dr. O'Brien\nSecond line",
      },
      new Date("2026-12-20T12:00:00.000Z"),
    );
    expect(ics).toContain("SUMMARY:Visit\\; follow-up\r\n");
    expect(ics).toContain("DESCRIPTION:Doctor: Dr. O'Brien\\nSecond line\r\n");
    expect(ics).toContain("STATUS:CANCELLED\r\n");
  });

  it("rejects invalid dates", () => {
    expect(() => createBookingCalendar({ ...base, startAt: "not-a-date" })).toThrow("Invalid startAt");
  });
});
