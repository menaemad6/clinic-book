import { describe, expect, it } from "vitest";

import { parseAiSuggestion } from "@/features/ai/suggest";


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
