import { describe, expect, it } from "vitest";

import { parseAiSuggestion } from "@/features/ai/suggest";
import { isReminderWindow } from "@/lib/email/reminders";

const doctorId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("parseAiSuggestion", () => {
  it("accepts a known doctor and valid urgency", () => {
    const result = parseAiSuggestion(
      JSON.stringify({
        suggested_doctor_id: doctorId,
        urgency: "soon",
        reason: "A cardiology consultation fits this description.",
      }),
      [doctorId],
    );

    expect(result).toEqual({
      doctorId,
      urgency: "soon",
      reason: "A cardiology consultation fits this description.",
    });
  });

  it("rejects an unknown doctor id", () => {
    expect(
      parseAiSuggestion(
        JSON.stringify({
          suggested_doctor_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          urgency: "routine",
          reason: "Choose this doctor.",
        }),
        [doctorId],
      ),
    ).toBeNull();
  });

  it("rejects invalid urgency and invalid JSON", () => {
    expect(
      parseAiSuggestion(
        JSON.stringify({ suggested_doctor_id: doctorId, urgency: "urgent", reason: "x" }),
        [doctorId],
      ),
    ).toBeNull();
    expect(parseAiSuggestion("not json", [doctorId])).toBeNull();
  });

  it("always escalates emergency output", () => {
    const result = parseAiSuggestion(
      JSON.stringify({
        suggested_doctor_id: doctorId,
        urgency: "emergency",
        reason: "Call emergency services.",
      }),
      [doctorId],
    );

    expect(result?.urgency).toBe("emergency");
    expect(result?.doctorId).toBeNull();
  });
});

describe("isReminderWindow", () => {
  const now = new Date("2026-12-07T09:00:00.000Z");

  it("accepts 23 to 25 hours before the appointment", () => {
    expect(isReminderWindow("2026-12-08T08:00:00.000Z", now)).toBe(true);
    expect(isReminderWindow("2026-12-08T10:00:00.000Z", now)).toBe(true);
  });

  it("rejects bookings outside the window", () => {
    expect(isReminderWindow("2026-12-07T12:00:00.000Z", now)).toBe(false);
    expect(isReminderWindow("2026-12-09T12:00:00.000Z", now)).toBe(false);
  });
});
