import { randomUUID } from "node:crypto";
import { bookingBodySchema } from "@/server/api/schemas";
import { clientKey, rateLimit } from "@/server/api/rate-limit";
import { fail, failFromZod, ok } from "@/server/api/respond";
import type { BookingDTO } from "@/features/booking/core/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!rateLimit(`booking:${clientKey(request)}`, 20)) {
    return fail("Too many requests. Try again shortly.", 429);
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = bookingBodySchema.safeParse(json);
  if (!parsed.success) {
    return failFromZod(parsed.error);
  }

  const start = new Date(parsed.data.startAt);
  const end = new Date(start.getTime() + 30 * 60_000);

  const booking: BookingDTO = {
    id: randomUUID(),
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    status: "confirmed",
    locationId: parsed.data.locationId,
  };

  return ok({ booking, manageToken: randomUUID().replace(/-/g, "") }, 201);
}
