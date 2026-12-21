import { chatWithClinic } from "@/features/ai/chat";
import { aiChatBodySchema } from "@/server/api/schemas";
import { clientKey, rateLimit } from "@/server/api/rate-limit";
import { fail, failFromZod, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAFE_FALLBACK = {
  reply:
    "Sorry, the clinic assistant is unavailable right now. Please choose a doctor on the page or try again shortly.",
  suggestedDoctorId: null,
  emergency: false,
};

export async function POST(request: Request) {
  if (!rateLimit(`ai:${clientKey(request)}`, 15)) {
    return fail("Too many requests. Try again shortly.", 429);
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = aiChatBodySchema.safeParse(json);
  if (!parsed.success) return failFromZod(parsed.error);

  try {
    const reply = await chatWithClinic(parsed.data.tenantId, parsed.data.messages);
    return ok(reply);
  } catch (error: unknown) {
    console.error("AI chat failed", error);
    return ok(SAFE_FALLBACK);
  }
}
