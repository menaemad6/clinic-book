import { describe, expect, it } from "vitest";

import { atClinicTime } from "@/features/dashboard/day";
import { canAddWalkIn, canBlockFor, overlaps, planInterval } from "@/features/dashboard/schedule";
import type { StaffRole, Viewer } from "@/features/dashboard/types";

const viewer = (role: StaffRole, doctorId: string | null = null): Viewer => ({
  userId: "u",
  tenantId: "t",
  role,
  doctorId,
});

describe("atClinicTime", () => {
  it("converts Cairo wall-clock time to UTC", () => {
    // Late November is standard time in Cairo (UTC+2).
    expect(atClinicTime("2026-11-27", "10:00").toISOString()).toBe("2026-11-27T08:00:00.000Z");
  });
});

describe("permissions", () => {
  it("lets front-desk staff add walk-ins but not doctors", () => {
    expect(canAddWalkIn(viewer("owner"))).toBe(true);
    expect(canAddWalkIn(viewer("manager"))).toBe(true);
    expect(canAddWalkIn(viewer("receptionist"))).toBe(true);
    expect(canAddWalkIn(viewer("doctor", "doc-1"))).toBe(false);
  });

  it("lets a doctor block only their own time", () => {
    expect(canBlockFor(viewer("receptionist"), "doc-1")).toBe(true);
    expect(canBlockFor(viewer("doctor", "doc-1"), "doc-1")).toBe(true);
    expect(canBlockFor(viewer("doctor", "doc-1"), "doc-2")).toBe(false);
    expect(canBlockFor(viewer("doctor", null), null)).toBe(false);
  });
});

describe("planInterval", () => {
  const day = "2026-11-27";
  const confirmed = {
    startAt: "2026-11-27T08:00:00.000Z",
    endAt: "2026-11-27T08:30:00.000Z",
    status: "confirmed" as const,
  };

  it("uses the service duration for a walk-in", () => {
    expect(planInterval({ day, from: "11:00", durationMin: 45, existing: [] })).toEqual({
      ok: true,
      startAt: "2026-11-27T09:00:00.000Z",
      endAt: "2026-11-27T09:45:00.000Z",
    });
  });

  it("uses the chosen range for a block", () => {
    const plan = planInterval({ day, from: "13:00", to: "15:30", existing: [] });
    expect(plan).toMatchObject({
      ok: true,
      startAt: "2026-11-27T11:00:00.000Z",
      endAt: "2026-11-27T13:30:00.000Z",
    });
  });

  it("rejects an end time at or before the start", () => {
    expect(planInterval({ day, from: "13:00", to: "13:00", existing: [] }).ok).toBe(false);
    expect(planInterval({ day, from: "13:00", to: "12:00", existing: [] }).ok).toBe(false);
  });

  it("rejects a time that overlaps a booking or block", () => {
    expect(planInterval({ day, from: "10:15", existing: [confirmed] })).toEqual({
      ok: false,
      error: "This time overlaps another booking or block.",
    });
    const blocked = { ...confirmed, status: "blocked" as const };
    expect(planInterval({ day, from: "09:00", to: "12:00", existing: [blocked] }).ok).toBe(false);
  });

  it("ignores cancelled bookings and allows back-to-back slots", () => {
    const cancelled = { ...confirmed, status: "cancelled" as const };
    expect(planInterval({ day, from: "10:00", existing: [cancelled] }).ok).toBe(true);
    expect(planInterval({ day, from: "10:30", existing: [confirmed] }).ok).toBe(true);
    expect(planInterval({ day, from: "09:30", existing: [confirmed] }).ok).toBe(true);
  });
});

describe("overlaps", () => {
  it("treats ranges as half-open", () => {
    const a = { startAt: "2026-11-27T08:00:00Z", endAt: "2026-11-27T09:00:00Z" };
    expect(overlaps(a, { startAt: "2026-11-27T09:00:00Z", endAt: "2026-11-27T10:00:00Z" })).toBe(
      false,
    );
    expect(overlaps(a, { startAt: "2026-11-27T08:59:00Z", endAt: "2026-11-27T10:00:00Z" })).toBe(
      true,
    );
  });
});
