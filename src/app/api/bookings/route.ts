import { createBooking } from "@/features/booking/core/service";
import { bookingBodySchema } from "@/server/api/schemas";
import { clientKey, rateLimit } from "@/server/api/rate-limit";
import { fail, failFromZod, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`booking:${clientKey(request)}`, 20)) {
    return fail("Too many requests. Try again shortly.", 429);
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = bookingBodySchema.safeParse(json);
  if (!parsed.success) return failFromZod(parsed.error);

  try {
    const result = await createBooking(parsed.data);
    if (!result.ok) return fail(result.error.message, result.error.status);
    return ok({ booking: result.booking, manageToken: result.manageToken }, 201);
  } catch (error: unknown) {
    console.error("Booking failed", error);
    return fail("Could not create the booking. Please try again.", 500);
  }
}
