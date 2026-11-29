import { describe, expect, it, vi } from "vitest";

import { POST as cancel } from "@/app/api/bookings/[token]/cancel/route";
import { POST as reschedule } from "@/app/api/bookings/[token]/reschedule/route";
import { POST as createBooking } from "@/app/api/bookings/route";
import { GET as availability } from "@/app/api/availability/route";

vi.mock("@/features/booking/core/service", () => ({
  createBooking: vi.fn(async () => ({
    ok: true,
    booking: {
      id: "booking-id",
      startAt: "2026-12-01T10:00:00.000Z",
      endAt: "2026-12-01T10:30:00.000Z",
      status: "confirmed",
      locationId: "location-id",
    },
    manageToken: "token",
  })),
  rescheduleBooking: vi.fn(async () => ({
    ok: true,
    booking: {
      id: "booking-id",
      startAt: "2026-12-01T11:00:00.000Z",
      endAt: "2026-12-01T11:30:00.000Z",
      status: "confirmed",
      locationId: "location-id",
    },
    manageToken: "token",
  })),
  cancelBooking: vi.fn(async () => ({
    ok: true,
    booking: {
      id: "booking-id",
      startAt: "2026-12-01T10:00:00.000Z",
      endAt: "2026-12-01T10:30:00.000Z",
      status: "cancelled",
      locationId: "location-id",
    },
    manageToken: "token",
  })),
}));
vi.mock("@/features/availability/data", () => ({
  getAvailability: vi.fn(async () => ({ ok: true, value: { slots: [] } })),
}));

const doctorId = "00000000-0000-4000-8000-000000000000";

const jsonRequest = (url: string, body: unknown) =>
  new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("API route handlers", () => {
  it("serves availability from the App Router", async () => {
    const response = await availability(
      new Request(`http://localhost/api/availability?doctorId=${doctorId}&date=2026-12-01`),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ slots: [] });
  });

  it("serves the booking stub from the App Router", async () => {
    const response = await createBooking(
      jsonRequest("http://localhost/api/bookings", {
        doctorId,
        serviceId: doctorId,
        locationId: doctorId,
        startAt: "2026-12-01T10:00:00.000Z",
        patient: { name: "Sara Ali", phone: "01001234567", age: 30 },
      }),
    );
    expect(response.status).toBe(201);
  });

  it("serves reschedule and cancel from the App Router", async () => {
    const context = { params: Promise.resolve({ token: "test-token" }) };
    const rescheduled = await reschedule(
      jsonRequest("http://localhost/api/bookings/test-token/reschedule", {
        startAt: "2026-12-01T11:00:00.000Z",
      }),
      context,
    );
    expect(rescheduled.status).toBe(200);

    const cancelled = await cancel(
      new Request("http://localhost/api/bookings/test-token/cancel", { method: "POST" }),
      context,
    );
    expect(cancelled.status).toBe(200);
  });
});
