import type { AiSuggestion, Urgency } from "@/features/booking/core/types";
import { createAdminClient } from "@/lib/supabase/admin";

const EMERGENCY =
  /chest pain|breathing (difficulty|trouble)|shortness of breath|severe bleeding|bleeding heavily|stroke|face droop|slurred speech|loss of consciousness|unconscious|fainted|seizure|suicid|overdose/i;

const SOON = /fever|pain|infection|injury|rash|swelling|vomiting|diarrh|dizzy|migraine/i;

const SPECIALTY_HINTS: Array<{ pattern: RegExp; specialty: string }> = [
  { pattern: /heart|chest|palpitation|blood pressure|cardio/i, specialty: "cardio" },
  { pattern: /skin|rash|hair|acne|itch|derma/i, specialty: "derma" },
  { pattern: /child|kid|baby|infant|pediatric|fever/i, specialty: "pediatric" },
];

type DoctorRow = {
  id: string;
  name: string;
  specialty: string | null;
  tenant_id: string;
  services: { name: string; duration_min: number; is_default: boolean }[] | null;
};

export type AiContextDoctor = {
  id: string;
  name: string;
  specialty: string;
  serviceName: string;
};

const emergencySuggestion = (): AiSuggestion => ({
  doctorId: null,
  urgency: "emergency",
  reason: "This sounds like an emergency. Go to the nearest emergency room now.",
});

export function parseAiSuggestion(
  raw: string,
  allowedDoctorIds: string[],
): AiSuggestion | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;

  const value = parsed as Record<string, unknown>;
  const doctorId = typeof value.suggested_doctor_id === "string" ? value.suggested_doctor_id : null;
  const urgency = value.urgency;
  const reason = typeof value.reason === "string" ? value.reason.trim() : "";

  if (!["routine", "soon", "emergency"].includes(String(urgency))) return null;
  if (urgency === "emergency") return emergencySuggestion();
  if (doctorId !== null && !allowedDoctorIds.includes(doctorId)) return null;
  if (!reason) return null;

  return { doctorId, urgency: urgency as Urgency, reason: reason.slice(0, 240) };
}

function heuristicSuggestion(text: string, doctors: AiContextDoctor[]): AiSuggestion {
  if (EMERGENCY.test(text)) return emergencySuggestion();

  const hint = SPECIALTY_HINTS.find((entry) => entry.pattern.test(text));
  const match = hint
    ? doctors.find((doctor) => doctor.specialty.toLowerCase().includes(hint.specialty))
    : undefined;
  const doctor = match ?? (doctors.length === 1 ? doctors[0] : null);

  if (!doctor) {
    return {
      doctorId: null,
      urgency: SOON.test(text) ? "soon" : "routine",
      reason: "Please choose a doctor so we can suggest the right appointment.",
    };
  }

  return {
    doctorId: doctor.id,
    urgency: SOON.test(text) ? "soon" : "routine",
    reason: `${doctor.specialty || "General"} consultation is the best next step for this description.`,
  };
}

async function askModel(
  text: string,
  doctors: AiContextDoctor[],
): Promise<AiSuggestion | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const allowed = doctors.map((doctor) => ({
    doctor_id: doctor.id,
    name: doctor.name,
    specialty: doctor.specialty,
    service: doctor.serviceName,
  }));

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8_000),
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You help a patient choose a doctor. Return strict JSON: " +
              '{"suggested_doctor_id":"uuid or null","urgency":"routine|soon|emergency","reason":"one short sentence"}. ' +
              "Only use a doctor_id from the allowed list. Never diagnose, never mention medicine or dosage, " +
              "never reassure. Emergency symptoms must return urgency emergency and suggested_doctor_id null. " +
              "The reason must be a booking suggestion, not a diagnosis.",
          },
          {
            role: "user",
            content: `Allowed doctors: ${JSON.stringify(allowed)}\nPatient: ${text}`,
          },
        ],
      }),
    });

    if (!response.ok) return null;
    const body = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = body.choices?.[0]?.message?.content;
    if (!content) return null;
    return parseAiSuggestion(content, doctors.map((doctor) => doctor.id));
  } catch {
    return null;
  }
}

export async function suggestDoctor(tenantId: string, text: string): Promise<AiSuggestion> {
  if (EMERGENCY.test(text)) return emergencySuggestion();

  const admin = createAdminClient();
  const { data: tenant, error: tenantError } = await admin
    .from("tenants")
    .select("id, status")
    .eq("id", tenantId)
    .maybeSingle();
  if (tenantError) throw tenantError;
  if (!tenant || tenant.status !== "active") {
    return {
      doctorId: null,
      urgency: "routine",
      reason: "This clinic is not available for booking right now.",
    };
  }

  const { data, error } = await admin
    .from("doctors")
    .select("id, name, specialty, tenant_id, services(name, duration_min, is_default)")
    .eq("tenant_id", tenantId)
    .order("created_at");
  if (error) throw error;

  const doctors: AiContextDoctor[] = ((data ?? []) as DoctorRow[]).map((doctor) => {
    const services = doctor.services ?? [];
    const service = services.find((row) => row.is_default) ?? services[0];
    return {
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty ?? "General",
      serviceName: service?.name ?? "",
    };
  });

  if (doctors.length === 0) {
    return {
      doctorId: null,
      urgency: "routine",
      reason: "This clinic has no doctors available for booking yet.",
    };
  }

  const model = await askModel(text, doctors);
  if (model) return model;

  return heuristicSuggestion(text, doctors);
}
