import { describe, expect, it } from "vitest";

import { normalizeEgyptianPhone } from "@/features/booking/core/phone";

describe("normalizeEgyptianPhone", () => {
  it("normalizes local and international mobile numbers", () => {
    expect(normalizeEgyptianPhone("01001234567")).toBe("+201001234567");
    expect(normalizeEgyptianPhone("+20 100 123 4567")).toBe("+201001234567");
    expect(normalizeEgyptianPhone("00201001234567")).toBe("+201001234567");
    expect(normalizeEgyptianPhone("011 2345 6789")).toBe("+201123456789");
  });

  it("rejects landlines and malformed values", () => {
    expect(normalizeEgyptianPhone("0223456789")).toBeNull();
    expect(normalizeEgyptianPhone("0100123")).toBeNull();
    expect(normalizeEgyptianPhone("not a phone")).toBeNull();
  });
});
