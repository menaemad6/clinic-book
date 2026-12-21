import { describe, expect, it } from "vitest";

import {
  breakdown,
  buildAnalytics,
  cancellationRate,
  countBookings,
  formatRate,
  upcomingConfirmed,
  type CountedBooking,
} from "@/features/analytics/aggregate";

// Cairo is UTC+2 in December, so 22:30Z on the 15th is 00:30 on the 16th.
const b = (
  startAt: string,
  status: CountedBooking["status"] = "confirmed",
  doctorId = "doc-1",
  locationId = "loc-1",
): CountedBooking => ({ startAt, status, doctorId, locationId });

const bookings: CountedBooking[] = [
  b("2026-12-15T22:30:00Z"), // Wed 16 Dec (Cairo), today
  b("2026-12-16T08:00:00Z", "cancelled"), // today
  b("2026-12-16T09:00:00Z", "blocked"), // today, blocked
  b("2026-12-14T08:00:00Z", "confirmed", "doc-2", "loc-3"), // Mon, this week
  b("2026-12-20T08:00:00Z", "confirmed", "doc-2", "loc-3"), // Sun, this week
  b("2026-12-21T08:00:00Z", "confirmed", "doc-1", "loc-2"), // next week, this month
  b("2026-12-31T22:30:00Z"), // 00:30 on 1 Jan 2027 in Cairo, next month
  b("2026-11-30T08:00:00Z", "cancelled"), // last month
];

const doctors = [
  { id: "doc-1", name: "Dr. One" },
  { id: "doc-2", name: "Dr. Two" },
  { id: "doc-3", name: "Dr. Three" },
];
const locations = [
  { id: "loc-1", name: "Downtown" },
  { id: "loc-2", name: "Nasr City" },
  { id: "loc-3", name: "Maadi" },
];

describe("countBookings", () => {
  it("counts by Cairo day and leaves blocked time out", () => {
    expect(countBookings(bookings, { from: "2026-12-16", to: "2026-12-16" })).toBe(2);
    expect(countBookings(bookings, { from: "2026-12-14", to: "2026-12-20" })).toBe(4);
    expect(countBookings(bookings, { from: "2026-12-01", to: "2026-12-31" })).toBe(5);
  });
});

describe("cancellationRate", () => {
  it("is cancelled over confirmed plus cancelled", () => {
    expect(cancellationRate(bookings)).toEqual({ cancelled: 2, total: 7, rate: 2 / 7 });
  });

  it("has no rate when there are no bookings", () => {
    expect(cancellationRate([b("2026-12-16T09:00:00Z", "blocked")])).toEqual({
      cancelled: 0,
      total: 0,
      rate: null,
    });
  });

  it("formats as a percentage", () => {
    expect(formatRate(2 / 7)).toBe("28.6%");
    expect(formatRate(0)).toBe("0%");
    expect(formatRate(null)).toBe("—");
  });
});

describe("upcomingConfirmed", () => {
  it("counts confirmed bookings from now on", () => {
    expect(upcomingConfirmed(bookings, new Date("2026-12-16T08:30:00Z"))).toBe(3);
  });
});

describe("breakdown", () => {
  it("lists every item, busiest first, without blocked time", () => {
    const rows = breakdown(bookings, doctors, "doctorId");
    expect(rows.map((row) => [row.name, row.count])).toEqual([
      ["Dr. One", 5],
      ["Dr. Two", 2],
      ["Dr. Three", 0],
    ]);
    expect(rows[0]?.share).toBeCloseTo(5 / 7);
  });

  it("gives zero shares when nothing is booked", () => {
    expect(breakdown([], locations, "locationId").every((row) => row.share === 0)).toBe(true);
  });
});

describe("buildAnalytics", () => {
  it("matches the fixture for this month", () => {
    const result = buildAnalytics({
      bookings,
      doctors,
      locations,
      range: { from: "2026-12-01", to: "2026-12-31" },
      today: "2026-12-16",
      upcoming: 3,
    });

    expect(result).toMatchObject({ today: 2, week: 4, month: 5, upcoming: 3, rangeTotal: 5 });
    expect(result.cancellation).toEqual({ cancelled: 1, total: 5, rate: 0.2 });
    expect(result.byDoctor.map((row) => row.count)).toEqual([3, 2, 0]);
    expect(result.byLocation.map((row) => [row.id, row.count])).toEqual([
      ["loc-1", 2],
      ["loc-3", 2],
      ["loc-2", 1],
    ]);
  });
});
