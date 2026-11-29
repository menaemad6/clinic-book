import { describe, expect, it } from "vitest";

import { demoDay } from "@/features/dashboard/fixtures";
import type { Viewer } from "@/features/dashboard/types";
import { buildDayView, dashboardHref, scopeToViewer } from "@/features/dashboard/view";

const day = demoDay("2026-11-26");

const viewer = (overrides: Partial<Viewer>): Viewer => ({
  userId: "u",
  tenantId: "t",
  role: "manager",
  doctorId: null,
  ...overrides,
});

describe("scopeToViewer", () => {
  it("shows the whole clinic to a manager or receptionist", () => {
    expect(scopeToViewer(day, viewer({ role: "manager" }))).toEqual(day);
    expect(scopeToViewer(day, viewer({ role: "receptionist" }))).toEqual(day);
  });

  it("shows a doctor only their own doctor, locations and bookings", () => {
    const scoped = scopeToViewer(day, viewer({ role: "doctor", doctorId: "doc-2" }));
    expect(scoped.doctors.map((d) => d.id)).toEqual(["doc-2"]);
    expect(scoped.locations.every((l) => l.doctorId === "doc-2")).toBe(true);
    expect(scoped.bookings.length).toBeGreaterThan(0);
    expect(scoped.bookings.every((b) => b.doctorId === "doc-2")).toBe(true);
  });

  it("shows nothing to a doctor account with no linked doctor", () => {
    const scoped = scopeToViewer(day, viewer({ role: "doctor", doctorId: null }));
    expect(scoped).toEqual({ doctors: [], locations: [], bookings: [] });
  });
});

describe("buildDayView", () => {
  it("makes one column per doctor with bookings sorted by time", () => {
    const view = buildDayView(day, null);
    expect(view.locationId).toBeNull();
    expect(view.columns.map((c) => c.doctor.id)).toEqual(["doc-1", "doc-2"]);
    const starts = view.bookings.map((b) => b.startAt);
    expect(starts).toEqual([...starts].sort());
    expect(view.columns.flatMap((c) => c.bookings)).toHaveLength(day.bookings.length);
  });

  it("filters by location and keeps only that location's doctor", () => {
    const view = buildDayView(day, "loc-2");
    expect(view.locationId).toBe("loc-2");
    expect(view.columns.map((c) => c.doctor.id)).toEqual(["doc-1"]);
    expect(view.bookings.every((b) => b.locationId === "loc-2")).toBe(true);
  });

  it("ignores an unknown location id", () => {
    const view = buildDayView(day, "not-a-location");
    expect(view.locationId).toBeNull();
    expect(view.bookings).toHaveLength(day.bookings.length);
  });
});

describe("dashboardHref", () => {
  it("builds the date and optional location query", () => {
    expect(dashboardHref("2026-11-26", null)).toBe("/dashboard?date=2026-11-26");
    expect(dashboardHref("2026-11-26", "loc-1")).toBe("/dashboard?date=2026-11-26&location=loc-1");
  });
});
