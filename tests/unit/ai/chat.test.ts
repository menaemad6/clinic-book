import { describe, expect, it, vi } from "vitest";

import {
  EMERGENCY_MESSAGE,
  answerClinicQuestion,
  buildFallbackReply,
  buildSystemPrompt,
  isEmergencyText,
  parseChatReply,
  type ClinicContext,
} from "@/features/ai/chat";

const doctorId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const otherDoctorId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

const context: ClinicContext = {
  tenantId: "11111111-1111-4111-8111-111111111111",
  tenantName: "Dr. Ahmed Clinic",
  tenantType: "doctor",
  doctors: [
    {
      id: doctorId,
      name: "Dr. Ahmed Hassan",
      specialty: "Dermatology",
      bio: "Skin, hair and acne care.",
      services: [
        { id: "service-1", name: "Consultation", durationMin: 30, isDefault: true },
      ],
      locations: [
        {
          id: "location-1",
          name: "Downtown Clinic",
          address: "12 Tahrir St, Cairo",
          phone: "01000000001",
          isDefault: true,
        },
      ],
      hours: [{ weekday: 1, startTime: "09:00", endTime: "17:00", locationId: null }],
    },
  ],
};

function jsonResponse(content: string, ok = true) {
  return {
    ok,
    json: async () => ({ choices: [{ message: { content } }] }),
  } as unknown as Response;
}

describe("isEmergencyText", () => {
  it("detects emergency phrases", () => {
    expect(isEmergencyText("I have severe chest pain")).toBe(true);
    expect(isEmergencyText("Where are you located?")).toBe(false);
  });
});

describe("parseChatReply", () => {
  it("accepts a valid reply with an allowed doctor id", () => {
    const result = parseChatReply(
      JSON.stringify({
        reply: "Dr. Ahmed Hassan can help with skin questions.",
        suggested_doctor_id: doctorId,
        emergency: false,
      }),
      [doctorId],
    );
    expect(result).toEqual({
      reply: "Dr. Ahmed Hassan can help with skin questions.",
      suggestedDoctorId: doctorId,
      emergency: false,
    });
  });

  it("accepts fenced JSON and null doctor id", () => {
    expect(
      parseChatReply(
        '```json\n{"reply":"We are open Monday.","suggested_doctor_id":null,"emergency":false}\n```',
        [doctorId],
      ),
    ).toEqual({
      reply: "We are open Monday.",
      suggestedDoctorId: null,
      emergency: false,
    });
  });

  it("rejects unknown doctor ids, invalid JSON and malformed fields", () => {
    expect(
      parseChatReply(
        JSON.stringify({
          reply: "Try this doctor.",
          suggested_doctor_id: otherDoctorId,
          emergency: false,
        }),
        [doctorId],
      ),
    ).toBeNull();
    expect(parseChatReply("not json", [doctorId])).toBeNull();
    expect(parseChatReply('{"reply":"","emergency":false}', [doctorId])).toBeNull();
    expect(parseChatReply('{"reply":"Hi","emergency":"yes"}', [doctorId])).toBeNull();
  });

  it("always escalates when the model flags emergency", () => {
    expect(
      parseChatReply(
        JSON.stringify({
          reply: "Call emergency services.",
          suggested_doctor_id: doctorId,
          emergency: true,
        }),
        [doctorId],
      ),
    ).toEqual({
      reply: EMERGENCY_MESSAGE,
      suggestedDoctorId: null,
      emergency: true,
    });
  });
});

describe("buildSystemPrompt", () => {
  it("grounds the model in clinic data and safety rules", () => {
    const prompt = buildSystemPrompt(context);
    expect(prompt).toContain("Dr. Ahmed Clinic");
    expect(prompt).toContain("Dr. Ahmed Hassan");
    expect(prompt).toContain("Dermatology");
    expect(prompt).toContain("12 Tahrir St, Cairo");
    expect(prompt).toContain("Monday");
    expect(prompt).toContain("Never diagnose");
    expect(prompt).toContain("emergency");
    expect(prompt).toContain("suggested_doctor_id");
  });
});

describe("buildFallbackReply", () => {
  it("escalates emergency phrases before any fallback", () => {
    expect(buildFallbackReply("I have severe chest pain", context)).toEqual({
      reply: EMERGENCY_MESSAGE,
      suggestedDoctorId: null,
      emergency: true,
    });
  });

  it("answers location and hours from clinic data", () => {
    const location = buildFallbackReply("Where are you located?", context);
    expect(location.reply).toContain("Downtown Clinic");
    expect(location.reply).toContain("12 Tahrir St, Cairo");
    expect(location.suggestedDoctorId).toBeNull();

    const hours = buildFallbackReply("What are your opening hours?", context);
    expect(hours.reply).toContain("Monday: 09:00-17:00");
    expect(hours.reply).toContain("Africa/Cairo");
  });

  it("explains booking, services, payment and doctors", () => {
    const booking = buildFallbackReply("How do I book an appointment?", context);
    expect(booking.reply).toContain("To book an appointment");
    expect(booking.suggestedDoctorId).toBe(doctorId);

    const services = buildFallbackReply("What services do you offer?", context);
    expect(services.reply).toContain("Consultation (30 minutes)");

    const payment = buildFallbackReply("How much does it cost?", context);
    expect(payment.reply).toContain("Payment is made at the clinic");

    const doctor = buildFallbackReply("Which doctor should I see for a skin rash?", context);
    expect(doctor.suggestedDoctorId).toBe(doctorId);
    expect(doctor.reply).toContain("Dr. Ahmed Hassan");
  });

  it("lists doctors instead of guessing for multi-doctor clinics", () => {
    const multi: ClinicContext = {
      ...context,
      doctors: [
        ...context.doctors,
        {
          ...context.doctors[0]!,
          id: otherDoctorId,
          name: "Dr. Mona Ali",
          specialty: "Cardiology",
          bio: "Heart care.",
        },
      ],
    };
    const reply = buildFallbackReply("Which doctor should I see?", multi);
    expect(reply.suggestedDoctorId).toBeNull();
    expect(reply.reply).toContain("Dr. Ahmed Hassan");
    expect(reply.reply).toContain("Dr. Mona Ali");
  });

  it("never gives medical advice for generic symptom text", () => {
    const reply = buildFallbackReply("I have a headache, what medicine should I take?", context);
    expect(reply.reply).toContain("cannot give medical advice");
    expect(reply.suggestedDoctorId).toBeNull();
  });
});

describe("answerClinicQuestion", () => {
  it("escalates emergency text without calling the model", async () => {
    const fetchImpl = vi.fn();
    const reply = await answerClinicQuestion(
      context,
      [{ role: "user", content: "severe chest pain" }],
      { apiKey: "test-key", fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(reply).toEqual({
      reply: EMERGENCY_MESSAGE,
      suggestedDoctorId: null,
      emergency: true,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("falls back without an API key", async () => {
    const fetchImpl = vi.fn();
    const reply = await answerClinicQuestion(
      context,
      [{ role: "user", content: "Where are you located?" }],
      { apiKey: "", fetchImpl: fetchImpl as unknown as typeof fetch },
    );
    expect(reply.reply).toContain("Downtown Clinic");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("calls Groq server-side and validates the JSON reply", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse(
        JSON.stringify({
          reply: "Dr. Ahmed Hassan specializes in skin care.",
          suggested_doctor_id: doctorId,
          emergency: false,
        }),
      ),
    );
    const history = [
      { role: "user" as const, content: "Which doctor treats skin?" },
    ];
    const reply = await answerClinicQuestion(context, history, {
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(reply).toEqual({
      reply: "Dr. Ahmed Hassan specializes in skin care.",
      suggestedDoctorId: doctorId,
      emergency: false,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-key");
    const body = JSON.parse(init.body as string) as {
      model: string;
      messages: Array<{ role: string; content: string }>;
    };
    expect(body.model).toBe("test-model");
    expect(body.messages[0]?.role).toBe("system");
    expect(body.messages[0]?.content).toContain("Dr. Ahmed Clinic");
    expect(body.messages.at(-1)).toEqual(history[0]);
  });

  it("falls back on model errors, invalid JSON or unknown doctors", async () => {
    const cases: Array<() => Promise<Response>> = [
      async () => jsonResponse("", false),
      async () => jsonResponse("not json"),
      async () =>
        jsonResponse(
          JSON.stringify({
            reply: "Try another doctor.",
            suggested_doctor_id: otherDoctorId,
            emergency: false,
          }),
        ),
      async () => {
        throw new Error("network down");
      },
    ];

    for (const fetchImpl of cases) {
      const reply = await answerClinicQuestion(
        context,
        [{ role: "user", content: "Where are you located?" }],
        { apiKey: "test-key", fetchImpl: fetchImpl as unknown as typeof fetch },
      );
      expect(reply.reply).toContain("Downtown Clinic");
      expect(reply.emergency).toBe(false);
      expect(reply.suggestedDoctorId).toBeNull();
    }
  });
});
