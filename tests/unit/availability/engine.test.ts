import { describe, expect, it } from "vitest";

import { generateSlots } from "@/features/availability/engine";
import { cairoTimeToUtc } from "@/features/availability/time";

const locationId = "11111111-0000-4000-8000-000000000001";
const monday = "2026-12-07";
const beforeDay = new Date("2026-12-07T00:00:00.000Z");

describe("generateSlots", () => {
  it("generates normal slots with the 5-minute buffer", () => {
    const slots = generateSlots({
      date: monday,
      now: beforeDay,
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId, weekday: 1, startTime: "09:00", endTime: "11:00" },
      ],
      bookings: [],
    });

    expect(slots.map((slot) => slot.startAt)).toEqual([
      "2026-12-07T07:00:00.000Z",
      "2026-12-07T07:35:00.000Z",
      "2026-12-07T08:10:00.000Z",
    ]);
  });

  it("never crosses closing time with a full appointment plus buffer", () => {
    const slots = generateSlots({
      date: monday,
      now: beforeDay,
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId, weekday: 1, startTime: "09:00", endTime: "10:00" },
      ],
      bookings: [],
    });

    expect(slots).toHaveLength(1);
    expect(slots[0]?.endAt).toBe("2026-12-07T07:30:00.000Z");
  });

  it("returns no slots on a day off", () => {
    const slots = generateSlots({
      date: monday,
      now: beforeDay,
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId, weekday: 1, startTime: "09:00", endTime: "17:00" },
      ],
      timeOff: true,
      bookings: [],
    });

    expect(slots).toEqual([]);
  });

  it("removes slots that overlap an existing booking and its buffer", () => {
    const slots = generateSlots({
      date: monday,
      now: beforeDay,
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId, weekday: 1, startTime: "09:00", endTime: "11:00" },
      ],
      bookings: [
        { startAt: "2026-12-07T07:00:00.000Z", endAt: "2026-12-07T07:30:00.000Z" },
      ],
    });

    expect(slots.map((slot) => slot.startAt)).not.toContain("2026-12-07T07:00:00.000Z");
    expect(slots.map((slot) => slot.startAt)).toContain("2026-12-07T07:35:00.000Z");
  });

  it("removes a slot when its own buffer overlaps the next booking", () => {
    const slots = generateSlots({
      date: monday,
      now: beforeDay,
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId, weekday: 1, startTime: "09:00", endTime: "11:00" },
      ],
      bookings: [
        { startAt: "2026-12-07T07:32:00.000Z", endAt: "2026-12-07T08:02:00.000Z" },
      ],
    });

    expect(slots.map((slot) => slot.startAt)).not.toContain("2026-12-07T07:00:00.000Z");
    expect(slots.map((slot) => slot.startAt)).not.toContain("2026-12-07T07:35:00.000Z");
    expect(slots.map((slot) => slot.startAt)).toContain("2026-12-07T08:10:00.000Z");
  });
  it("hides slots that already started", () => {
    const slots = generateSlots({
      date: monday,
      now: new Date("2026-12-07T07:30:00.000Z"),
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId, weekday: 1, startTime: "09:00", endTime: "11:00" },
      ],
      bookings: [],
    });

    expect(slots.map((slot) => slot.startAt)).toEqual([
      "2026-12-07T07:35:00.000Z",
      "2026-12-07T08:10:00.000Z",
    ]);
  });

  it("uses shared doctor hours when a location has no specific rows", () => {
    const slots = generateSlots({
      date: monday,
      now: beforeDay,
      durationMin: 30,
      locationIds: [locationId],
      workingHours: [
        { locationId: null, weekday: 1, startTime: "09:00", endTime: "10:00" },
      ],
      bookings: [],
    });

    expect(slots).toHaveLength(1);
    expect(slots[0]?.locationId).toBe(locationId);
  });

  it("handles Cairo DST in summer and winter", () => {
    expect(cairoTimeToUtc("2026-07-01", "09:00").toISOString()).toBe(
      "2026-07-01T06:00:00.000Z",
    );
    expect(cairoTimeToUtc("2026-12-01", "09:00").toISOString()).toBe(
      "2026-12-01T07:00:00.000Z",
    );
  });
});
