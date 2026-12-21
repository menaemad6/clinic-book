import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/booking/core/service", () => ({
  getBookingDetails: vi.fn(),
}));

import { getBookingDetails } from "@/features/booking/core/service";
import { GET as calendar } from "@/app/api/bookings/[token]/calendar/route";

const details = {
  id: "booking-123",
  status: "confirmed" as const,
  startAt: "2026-12-21T09:00:00.000Z",
  endAt: "2026-12-21T09:30:00.000Z",
  manageToken: "private-token",
  patientName: "Sara Patient",
  phone: "01001234567",
  age: 32,
  patientEmail: "sara@example.com",
  doctorName: "Dr. Ahmed Hassan",
  doctorPhone: null,
  locationName: "Downtown Clinic",
  locationAddress: "12 Tahrir St, Cairo",
  locationMapUrl: null,
  serviceName: "Consultation",
  durationMin: 30,
};

function context(token = "private-token") {
  return { params: Promise.resolve({ token }) };
}

describe("GET /api/bookings/[token]/calendar", () => {
  it("returns a confirmed ICS attachment with the expected headers and no patient PII", async () => {
    vi.mocked(getBookingDetails).mockResolvedValueOnce({ ...details });
    const response = await calendar(
      new Request("http://localhost/api/bookings/private-token/calendar"),
      context(),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/calendar; charset=utf-8");
    expect(response.headers.get("content-disposition")).toBe(
      'attachment; filename="appointment.ics"',
    );
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.text();
    expect(body).toContain("BEGIN:VCALENDAR");
    expect(body).toContain("SUMMARY:Consultation");
    expect(body).toContain("LOCATION:Downtown Clinic\\, 12 Tahrir St\\, Cairo");
    expect(body).not.toContain("Sara Patient");
    expect(body).not.toContain("01001234567");
    expect(body).not.toContain("sara@example.com");
  });

  it("returns 404 for a missing booking", async () => {
    vi.mocked(getBookingDetails).mockResolvedValueOnce(null);
    const response = await calendar(new Request("http://localhost/x"), context("missing"));
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: "Booking not found." });
  });

  it("rejects cancelled and blocked bookings with 409", async () => {
    vi.mocked(getBookingDetails).mockResolvedValueOnce({ ...details, status: "cancelled" });
    const cancelled = await calendar(new Request("http://localhost/x"), context());
    expect(cancelled.status).toBe(409);

    vi.mocked(getBookingDetails).mockResolvedValueOnce({ ...details, status: "blocked" });
    const blocked = await calendar(new Request("http://localhost/x"), context());
    expect(blocked.status).toBe(409);
  });

  it("returns the standard 500 response on service failures", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.mocked(getBookingDetails).mockRejectedValueOnce(new Error("db down"));
    const response = await calendar(new Request("http://localhost/x"), context());
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Could not export this booking. Please try again.",
    });
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
