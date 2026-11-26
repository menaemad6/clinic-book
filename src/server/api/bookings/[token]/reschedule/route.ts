import { randomUUID } from "node:crypto";
import { rescheduleBodySchema } from "@/server/api/schemas";
import { fail, failFromZod, ok } from "@/server/api/respond";
import type { BookingDTO } from "@/features/booking/core/types";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  if (!token) {
    return fail("Booking not found", 404);
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = rescheduleBodySchema.safeParse(json);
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
    locationId: "00000000-0000-4000-8000-000000000000",
  };

  return ok({ booking });
}
