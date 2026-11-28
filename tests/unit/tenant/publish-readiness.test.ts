import { describe, expect, it } from "vitest";
import { missingPublishRequirements } from "@/features/tenant/publish-readiness";

describe("publish requirements", () => {
  const doctor = { name: "Practice Doctor", specialty: "Dermatology" };
  it("blocks publishing when no location is saved", () => {
    expect(missingPublishRequirements(doctor, 0, 1, 1)).toEqual(["at least one location"]);
  });
  it("accepts multiple locations", () => {
    expect(missingPublishRequirements(doctor, 2, 1, 1)).toEqual([]);
  });
  it("reports missing profile, service and hours", () => {
    expect(missingPublishRequirements(null, 1, 0, 0)).toHaveLength(3);
  });
});
