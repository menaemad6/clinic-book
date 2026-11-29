import { rescheduleBooking } from "@/features/booking/core/service";
import { rescheduleBodySchema } from "@/server/api/schemas";
import { fail, failFromZod, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ token: string }> };

export async function POST(request: Request, context: Context) {
  const { token } = await context.params;
  const json: unknown = await request.json().catch(() => null);
  const parsed = rescheduleBodySchema.safeParse(json);
  if (!parsed.success) return failFromZod(parsed.error);

  try {
    const result = await rescheduleBooking(token, parsed.data.startAt);
    if (!result.ok) return fail(result.error.message, result.error.status);
    return ok({ booking: result.booking, details: result.details });
  } catch (error: unknown) {
    console.error("Reschedule failed", error);
    return fail("Could not reschedule this booking. Please try again.", 500);
  }
}
