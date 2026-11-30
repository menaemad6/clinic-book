import { describe, expect, it } from "vitest";

import { accountLinksFor } from "@/features/auth/account-links";
import type { SessionProfile } from "@/features/auth/session";

const patient: SessionProfile = {
  kind: "patient",
  userId: "patient-1",
  name: "Mona Adel",
  email: "mona@example.com",
  initials: "MA",
  role: "patient",
  roleLabel: "Patient",
};

function staff(overrides: Partial<Extract<SessionProfile, { kind: "staff" }>> = {}) {
  return {
    kind: "staff",
    userId: "staff-1",
    name: "Dr. Ahmed Hassan",
    email: "ahmed@example.com",
    initials: "AH",
    role: "owner",
    roleLabel: "Clinic owner",
    tenantId: "tenant-1",
    tenantSlug: "ahmed-clinic",
    tenantStatus: "active",
    ...overrides,
  } satisfies SessionProfile;
}

describe("account menu links", () => {
  it("gives patients only their bookings", () => {
    expect(accountLinksFor(patient).map((link) => link.label)).toEqual(["My bookings"]);
  });

  it("gives a pending owner setup, dashboard, settings and their page", () => {
    expect(
      accountLinksFor(staff({ tenantStatus: "pending" })).map((link) => link.label),
    ).toEqual(["Finish setup", "Dashboard", "Settings", "View my page"]);
  });

  it("does not offer settings to a receptionist", () => {
    expect(
      accountLinksFor(
        staff({ role: "receptionist", roleLabel: "Reception", tenantSlug: null }),
      ).map((link) => link.label),
    ).toEqual(["Dashboard"]);
  });
});
