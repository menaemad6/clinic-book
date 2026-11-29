import { cancelBooking } from "@/features/booking/core/service";
import { fail, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ token: string }> };

export async function POST(_request: Request, context: Context) {
  const { token } = await context.params;

  try {
    const result = await cancelBooking(token);
    if (!result.ok) return fail(result.error.message, result.error.status);
    return ok({ booking: result.booking });
  } catch (error: unknown) {
    console.error("Cancel failed", error);
    return fail("Could not cancel this booking. Please try again.", 500);
  }
}
