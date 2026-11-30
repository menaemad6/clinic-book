import { describe, expect, it } from "vitest";

import { shouldRewriteForTenant, tenantSlugFromHost } from "@/lib/tenant-host";

describe("tenantSlugFromHost", () => {
  it("reads a tenant subdomain from the production root", () => {
    expect(tenantSlugFromHost("dr-ahmed.klinic.website", "klinic.website")).toBe("dr-ahmed");
  });

  it("reads a tenant subdomain from localhost", () => {
    expect(tenantSlugFromHost("dr-ahmed.localhost:3000", "klinic.website")).toBe("dr-ahmed");
  });

  it("ignores the root, www and reserved subdomains", () => {
    expect(tenantSlugFromHost("klinic.website", "klinic.website")).toBeNull();
    expect(tenantSlugFromHost("www.klinic.website", "klinic.website")).toBeNull();
    expect(tenantSlugFromHost("dashboard.klinic.website", "klinic.website")).toBeNull();
  });

  it("ignores unrelated hosts", () => {
    expect(tenantSlugFromHost("example.com", "klinic.website")).toBeNull();
    expect(tenantSlugFromHost(null, "klinic.website")).toBeNull();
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
