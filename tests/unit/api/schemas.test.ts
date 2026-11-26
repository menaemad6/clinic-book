import { describe, expect, it } from "vitest";
import {
  aiSuggestBodySchema,
  availabilityQuerySchema,
  bookingBodySchema,
  rescheduleBodySchema,
} from "@/server/api/schemas";

const id = "00000000-0000-4000-8000-000000000000";
const startAt = "2026-11-26T10:00:00.000Z";

describe("availabilityQuerySchema", () => {
  it("accepts a valid doctor and date", () => {
    expect(
      availabilityQuerySchema.safeParse({ doctorId: id, date: "2026-11-26" }).success,
    ).toBe(true);
  });

  it("rejects a malformed date", () => {
    expect(
      availabilityQuerySchema.safeParse({ doctorId: id, date: "26-11-2026" }).success,
    ).toBe(false);
  });
});

describe("bookingBodySchema", () => {
  it("accepts a valid booking and coerces age", () => {
    const result = bookingBodySchema.safeParse({
      doctorId: id,
      serviceId: id,
      locationId: id,
      startAt,
      patient: { name: "Sara Ali", phone: "01001234567", age: "34" },
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.patient.age).toBe(34);
  });

  it("rejects a missing patient name", () => {
    const result = bookingBodySchema.safeParse({
      doctorId: id,
      serviceId: id,
      locationId: id,
      startAt,
      patient: { phone: "01001234567", age: 30 },
    });
    expect(result.success).toBe(false);
  });

  it("rejects age over 120", () => {
    const result = bookingBodySchema.safeParse({
      doctorId: id,
      serviceId: id,
      locationId: id,
      startAt,
      patient: { name: "Sara Ali", phone: "01001234567", age: 121 },
    });
    expect(result.success).toBe(false);
  });
});

describe("rescheduleBodySchema", () => {
  it("requires an ISO datetime", () => {
    expect(rescheduleBodySchema.safeParse({ startAt }).success).toBe(true);
    expect(rescheduleBodySchema.safeParse({ startAt: "tomorrow" }).success).toBe(false);
  });
});

describe("aiSuggestBodySchema", () => {
  it("rejects empty text", () => {
    expect(aiSuggestBodySchema.safeParse({ tenantId: id, text: "   " }).success).toBe(false);
  });
});
