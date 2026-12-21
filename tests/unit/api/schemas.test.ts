import { describe, expect, it } from "vitest";
import {
  aiChatBodySchema,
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

describe("aiChatBodySchema", () => {
  it("accepts a valid conversation", () => {
    expect(
      aiChatBodySchema.safeParse({
        tenantId: id,
        messages: [{ role: "user", content: "Where are you located?" }],
      }).success,
    ).toBe(true);
  });

  it("rejects empty, overlong, or assistant-only conversations", () => {
    expect(aiChatBodySchema.safeParse({ tenantId: id, messages: [] }).success).toBe(false);
    expect(
      aiChatBodySchema.safeParse({
        tenantId: id,
        messages: [{ role: "assistant", content: "Hello" }],
      }).success,
    ).toBe(false);
    expect(
      aiChatBodySchema.safeParse({
        tenantId: id,
        messages: [{ role: "user", content: "x".repeat(1001) }],
      }).success,
    ).toBe(false);
    expect(
      aiChatBodySchema.safeParse({
        tenantId: id,
        messages: Array.from({ length: 11 }, () => ({ role: "user", content: "Hi" })),
      }).success,
    ).toBe(false);
  });
});
