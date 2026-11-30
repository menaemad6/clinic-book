import { describe, expect, it } from "vitest";

import { postLoginPath, signedInPath } from "@/features/auth/post-login";

describe("post-login routing", () => {
  it("sends patients to their bookings", () => {
    expect(postLoginPath(false)).toBe("/bookings");
  });

  it("sends pending clinic staff to onboarding", () => {
    expect(postLoginPath(true, "pending")).toBe("/onboarding");
  });

  it("sends active clinic staff to the dashboard", () => {
    expect(postLoginPath(true, "active")).toBe("/dashboard");
  });

  it("sends staff with an unknown tenant status to the dashboard", () => {
    expect(postLoginPath(true, null)).toBe("/dashboard");
  });
});

describe("signed-in auth page routing", () => {
  it("sends a signed-in patient to their bookings", () => {
    expect(signedInPath({ kind: "patient" })).toBe("/bookings");
  });

  it("sends signed-in staff with a pending clinic to onboarding", () => {
    expect(signedInPath({ kind: "staff", tenantStatus: "pending" })).toBe("/onboarding");
  });

  it("sends signed-in staff with an active clinic to the dashboard", () => {
    expect(signedInPath({ kind: "staff", tenantStatus: "active" })).toBe("/dashboard");
  });
});
