import { describe, expect, it } from "vitest";

import { shouldRewriteForTenant, tenantSlugFromHost } from "@/lib/tenant-host";

describe("tenantSlugFromHost", () => {
  it("reads a tenant subdomain from the production root", () => {
    expect(tenantSlugFromHost("dr-ahmed.clinicbook.app", "clinicbook.app")).toBe("dr-ahmed");
  });

  it("reads a tenant subdomain from localhost", () => {
    expect(tenantSlugFromHost("dr-ahmed.localhost:3000", "clinicbook.app")).toBe("dr-ahmed");
  });

  it("ignores the root, www and reserved subdomains", () => {
    expect(tenantSlugFromHost("clinicbook.app", "clinicbook.app")).toBeNull();
    expect(tenantSlugFromHost("www.clinicbook.app", "clinicbook.app")).toBeNull();
    expect(tenantSlugFromHost("dashboard.clinicbook.app", "clinicbook.app")).toBeNull();
  });

  it("ignores unrelated hosts", () => {
    expect(tenantSlugFromHost("example.com", "clinicbook.app")).toBeNull();
    expect(tenantSlugFromHost(null, "clinicbook.app")).toBeNull();
  });
});

describe("shouldRewriteForTenant", () => {
  it("rewrites public paths but not app, API or files", () => {
    expect(shouldRewriteForTenant("/")).toBe(true);
    expect(shouldRewriteForTenant("/about")).toBe(true);
    expect(shouldRewriteForTenant("/api/bookings")).toBe(false);
    expect(shouldRewriteForTenant("/dashboard")).toBe(false);
    expect(shouldRewriteForTenant("/booking/token")).toBe(false);
    expect(shouldRewriteForTenant("/logo.png")).toBe(false);
  });
});
