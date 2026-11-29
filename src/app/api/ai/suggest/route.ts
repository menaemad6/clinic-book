import { suggestDoctor } from "@/features/ai/suggest";
import { aiSuggestBodySchema } from "@/server/api/schemas";
import { clientKey, rateLimit } from "@/server/api/rate-limit";
import { fail, failFromZod, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`ai:${clientKey(request)}`, 15)) {
    return fail("Too many requests. Try again shortly.", 429);
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = aiSuggestBodySchema.safeParse(json);
  if (!parsed.success) return failFromZod(parsed.error);

  try {
    const suggestion = await suggestDoctor(parsed.data.tenantId, parsed.data.text);
    return ok(suggestion);
  } catch (error: unknown) {
    console.error("AI suggestion failed", error);
    return ok({
      doctorId: null,
      urgency: "routine",
      reason: "Please choose a doctor to continue with your booking.",
    });
  }
}
