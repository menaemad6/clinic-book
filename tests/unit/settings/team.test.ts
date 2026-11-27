import { describe, expect, it } from "vitest";

import {
  canManageTeam,
  doctorRemovalBlocker,
  inviteSchema,
  newDoctorSchema,
  staffRemovalBlocker,
} from "@/features/settings/team";

describe("canManageTeam", () => {
  it("allows owners and managers only", () => {
    expect(canManageTeam("owner")).toBe(true);
    expect(canManageTeam("manager")).toBe(true);
    expect(canManageTeam("receptionist")).toBe(false);
    expect(canManageTeam("doctor")).toBe(false);
  });
});

describe("inviteSchema", () => {
  it("normalises the email and accepts staff roles", () => {
    expect(inviteSchema.parse({ email: " Sara@Example.com ", role: "receptionist" })).toEqual({
      email: "sara@example.com",
      role: "receptionist",
    });
  });

  it("rejects inviting an owner or a bad email", () => {
    expect(inviteSchema.safeParse({ email: "sara@example.com", role: "owner" }).success).toBe(
      false,
    );
    expect(inviteSchema.safeParse({ email: "not-an-email", role: "manager" }).success).toBe(false);
  });
});

describe("newDoctorSchema", () => {
  it("requires a name and specialty", () => {
    expect(newDoctorSchema.safeParse({ name: "", specialty: "" }).success).toBe(false);
    expect(newDoctorSchema.parse({ name: " Dr. Omar ", specialty: "ENT" })).toEqual({
      name: "Dr. Omar",
      specialty: "ENT",
    });
  });
});

describe("staffRemovalBlocker", () => {
  const owner = { id: "u-owner", role: "owner" as const };
  const manager = { id: "u-manager", role: "manager" as const };
  const reception = { id: "u-rec", role: "receptionist" as const };

  it("lets a manager remove a receptionist", () => {
    expect(staffRemovalBlocker(manager, reception)).toBeNull();
  });

  it("only lets the owner remove a manager", () => {
    expect(staffRemovalBlocker(owner, manager)).toBeNull();
    expect(staffRemovalBlocker(manager, { id: "u-m2", role: "manager" })).toMatch(/Only the owner/);
  });

  it("never removes the owner, yourself, or acts for a receptionist", () => {
    expect(staffRemovalBlocker(manager, owner)).toMatch(/owner cannot be removed/);
    expect(staffRemovalBlocker(manager, manager)).toMatch(/yourself/);
    expect(staffRemovalBlocker(reception, { id: "u-r2", role: "receptionist" })).toMatch(
      /Only owners and managers/,
    );
  });
});

describe("doctorRemovalBlocker", () => {
  it("keeps at least one doctor", () => {
    expect(doctorRemovalBlocker({ doctorCount: 1, futureBookings: 0 })).toMatch(/at least one/);
  });

  it("blocks a doctor with upcoming bookings", () => {
    expect(doctorRemovalBlocker({ doctorCount: 2, futureBookings: 1 })).toBe(
      "This doctor has 1 upcoming booking. Cancel them first.",
    );
  });

  it("allows removing a spare doctor with no upcoming bookings", () => {
    expect(doctorRemovalBlocker({ doctorCount: 3, futureBookings: 0 })).toBeNull();
  });
});
