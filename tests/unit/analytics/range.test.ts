import { describe, expect, it } from "vitest";

import {
  analyticsHref,
  isDay,
  monthOf,
  normalizeRange,
  resolveRange,
  spanOf,
  utcBounds,
  weekOf,
} from "@/features/analytics/range";

describe("isDay", () => {
  it("accepts real calendar days only", () => {
    expect(isDay("2026-12-16")).toBe(true);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("2026-12-1")).toBe(false);
    expect(isDay(null)).toBe(false);
  });
});

describe("weekOf", () => {
  it("runs Monday to Sunday", () => {
    expect(weekOf("2026-12-16")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
    expect(weekOf("2026-12-14")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
    expect(weekOf("2026-12-20")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
  });

  it("crosses a month boundary", () => {
    expect(weekOf("2027-01-01")).toEqual({ from: "2026-12-28", to: "2027-01-03" });
  });
});

describe("monthOf", () => {
  it("covers the whole month, leap years included", () => {
    expect(monthOf("2026-12-16")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(monthOf("2028-02-10")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  });
});

describe("resolveRange", () => {
  const today = "2026-12-16";

  it("defaults to this month", () => {
    expect(resolveRange({}, today)).toEqual({
      preset: "month",
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });

  it("gives the last 30 days including today", () => {
    expect(resolveRange({ range: "30d" }, today)).toEqual({
      preset: "30d",
      from: "2026-11-17",
      to: "2026-12-16",
    });
  });

  it("accepts a custom range and puts reversed days in order", () => {
    expect(resolveRange({ range: "custom", from: "2026-12-10", to: "2026-12-01" }, today)).toEqual({
      preset: "custom",
      from: "2026-12-01",
      to: "2026-12-10",
    });
  });

  it("falls back to this month for an invalid custom range", () => {
    expect(resolveRange({ range: "custom", from: "nope", to: "2026-12-01" }, today).preset).toBe(
      "month",
    );
  });

  it("caps a custom range at 366 days", () => {
    expect(normalizeRange("2020-01-01", "2026-12-16")).toEqual({
      from: "2025-12-16",
      to: "2026-12-16",
    });
  });
});

describe("utcBounds", () => {
  it("starts and ends at Cairo midnight", () => {
    // Cairo is UTC+2 in winter.
    expect(utcBounds({ from: "2026-12-01", to: "2026-12-31" })).toEqual({
      from: "2026-11-30T22:00:00.000Z",
      to: "2026-12-31T22:00:00.000Z",
    });
  });
});

describe("spanOf / analyticsHref", () => {
  it("covers every range", () => {
    expect(
      spanOf([
        { from: "2026-12-01", to: "2026-12-31" },
        { from: "2026-11-30", to: "2026-12-06" },
      ]),
    ).toEqual({ from: "2026-11-30", to: "2026-12-31" });
  });

  it("builds page links", () => {
    expect(analyticsHref({ preset: "month" })).toBe("/dashboard/analytics");
    expect(analyticsHref({ preset: "30d" })).toBe("/dashboard/analytics?range=30d");
    expect(analyticsHref({ preset: "custom", from: "2026-12-01", to: "2026-12-05" })).toBe(
      "/dashboard/analytics?range=custom&from=2026-12-01&to=2026-12-05",
    );
  });
});
