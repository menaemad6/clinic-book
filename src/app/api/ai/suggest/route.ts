import { aiSuggestBodySchema } from "@/server/api/schemas";
import { clientKey, rateLimit } from "@/server/api/rate-limit";
import { fail, failFromZod, ok } from "@/server/api/respond";
import type { AiSuggestion } from "@/features/booking/core/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!rateLimit(`ai:${clientKey(request)}`, 15)) {
    return fail("Too many requests. Try again shortly.", 429);
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = aiSuggestBodySchema.safeParse(json);
  if (!parsed.success) {
    return failFromZod(parsed.error);
  }

  const suggestion: AiSuggestion = {
    doctorId: null,
    urgency: "routine",
    reason: "Please choose a doctor to continue with your booking.",
  };

  return ok(suggestion);
}
