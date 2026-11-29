import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { addWalkIn, blockSlot } from "@/features/dashboard/actions";
import { clearDemoAdds } from "@/features/dashboard/demo-store";
import { getDashboardDay } from "@/features/dashboard/queries";
import { demoViewer } from "@/features/dashboard/fixtures";

// With no Supabase keys the actions run against the in-memory demo store.
const day = "2026-11-27";
const patient = { name: "Walk In Patient", phone: "01011112222", age: 41 };

describe("dashboard actions (demo mode)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    clearDemoAdds();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("adds a walk-in that looks like an online booking", async () => {
    const result = await addWalkIn({ day, locationId: "loc-1", time: "14:00", patient });
    expect(result).toEqual({ ok: true });

    const { bookings } = await getDashboardDay(demoViewer, day, true);
    const walkIn = bookings.find((b) => b.patientName === patient.name);
    const online = bookings.find((b) => b.id === "b-1");
    expect(walkIn).toMatchObject({
      doctorId: "doc-1",
      locationId: "loc-1",
      locationName: "Downtown",
      status: "confirmed",
      phone: patient.phone,
      age: patient.age,
      startAt: "2026-11-27T12:00:00.000Z",
      endAt: "2026-11-27T12:30:00.000Z",
    });
    expect(Object.keys(walkIn!).sort()).toEqual(Object.keys(online!).sort());
  });

  it("blocks a range and then refuses a walk-in inside it", async () => {
    expect(await blockSlot({ day, locationId: "loc-3", from: "15:00", to: "16:00" })).toEqual({
      ok: true,
    });
    const { bookings } = await getDashboardDay(demoViewer, day, true);
    expect(bookings.some((b) => b.status === "blocked" && b.locationId === "loc-3")).toBe(true);

    const clash = await addWalkIn({ day, locationId: "loc-3", time: "15:30", patient });
    expect(clash).toEqual({ ok: false, error: "This time overlaps another booking or block." });
  });

  it("refuses a walk-in on top of an existing booking", async () => {
    // b-1 is Dr. Demo One at 10:00 Cairo; a doctor cannot be in two places.
    const result = await addWalkIn({ day, locationId: "loc-2", time: "10:00", patient });
    expect(result.ok).toBe(false);
  });

  it("rejects bad input with a readable message", async () => {
    const result = await addWalkIn({
      day,
      locationId: "loc-1",
      time: "14:00",
      patient: { ...patient, age: 200 },
    });
    expect(result).toEqual({ ok: false, error: "Age is not valid." });
  });

  it("rejects an unknown location", async () => {
    const result = await blockSlot({ day, locationId: "nope", from: "09:00", to: "10:00" });
    expect(result).toEqual({ ok: false, error: "That location was not found." });
  });
});
