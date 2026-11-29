import { describe, expect, it } from "vitest";

import { dayRange, formatTime, parseDay, shiftDay, todayIn } from "@/features/dashboard/day";

describe("todayIn / parseDay", () => {
  it("uses the Cairo day, not the UTC day", () => {
    // 23:30 UTC on the 25th is already the 26th in Cairo (UTC+2 in winter).
    expect(todayIn(new Date("2026-11-25T23:30:00Z"))).toBe("2026-11-26");
  });

  it("keeps a valid date param", () => {
    expect(parseDay("2026-12-01", new Date("2026-11-26T10:00:00Z"))).toBe("2026-12-01");
  });

  it("falls back to today for a missing or invalid date", () => {
    const now = new Date("2026-11-26T10:00:00Z");
    expect(parseDay(undefined, now)).toBe("2026-11-26");
    expect(parseDay("2026-02-30", now)).toBe("2026-11-26");
    expect(parseDay("26-11-2026", now)).toBe("2026-11-26");
  });
});

describe("shiftDay", () => {
  it("crosses month and year boundaries", () => {
    expect(shiftDay("2026-11-30", 1)).toBe("2026-12-01");
    expect(shiftDay("2027-01-01", -1)).toBe("2026-12-31");
  });
});

describe("dayRange", () => {
  it("covers a winter day in Cairo (UTC+2)", () => {
    expect(dayRange("2026-11-26")).toEqual({
      from: "2026-11-25T22:00:00.000Z",
      to: "2026-11-26T22:00:00.000Z",
    });
  });

  it("covers a summer day in Cairo (UTC+3)", () => {
    expect(dayRange("2026-07-01")).toEqual({
      from: "2026-06-30T21:00:00.000Z",
      to: "2026-07-01T21:00:00.000Z",
    });
  });
});

describe("formatTime", () => {
  it("formats in Cairo time, 24h", () => {
    expect(formatTime("2026-11-26T08:00:00.000Z")).toBe("10:00");
  });
});
