import { describe, expect, it } from "vitest";

import type { SessionProfile } from "@/features/auth/session";
import { heroActionsFor } from "@/features/landing/hero-actions";

const staff = (overrides: Partial<Extract<SessionProfile, { kind: "staff" }>> = {}): SessionProfile => ({
  kind: "staff",
  userId: "user-1",
  name: "Dr. Amin",
  email: "amin@example.com",
  initials: "DA",
  role: "owner",
  roleLabel: "Clinic owner",
  tenantId: "tenant-1",
  tenantSlug: "bright-clinic",
  tenantStatus: "active",
  ...overrides,
});

describe("heroActionsFor", () => {
  it("sends signed-out visitors to signup", () => {
    expect(heroActionsFor(null)).toEqual({
      primaryLabel: "Create your clinic page",
      primaryHref: "/signup",
      secondaryLabel: "See a live clinic page",
      secondaryHref: "/s/dr-ahmed",
    });
  });

  it("sends active clinic staff to the dashboard and their public page", () => {
    expect(heroActionsFor(staff())).toEqual({
      primaryLabel: "Dashboard",
      primaryHref: "/dashboard",
      secondaryLabel: "View your page",
      secondaryHref: "/s/bright-clinic",
    });
  });

  it("asks pending clinic staff to finish setup", () => {
    expect(heroActionsFor(staff({ tenantStatus: "pending" }))).toEqual({
      primaryLabel: "Dashboard",
      primaryHref: "/dashboard",
      secondaryLabel: "Finish setup",
      secondaryHref: "/onboarding",
    });
  });

  it("sends signed-in patients to their bookings", () => {
    expect(
      heroActionsFor({
        kind: "patient",
        userId: "user-2",
        name: "Mona",
        email: "mona@example.com",
        initials: "MO",
        role: "patient",
        roleLabel: "Patient",
      }),
    ).toEqual({
      primaryLabel: "My bookings",
      primaryHref: "/bookings",
      secondaryLabel: "See a live clinic page",
      secondaryHref: "/s/dr-ahmed",
    });
  });
});
