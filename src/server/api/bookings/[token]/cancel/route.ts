import { randomUUID } from "node:crypto";
import { fail, ok } from "@/server/api/respond";
import type { BookingDTO } from "@/features/booking/core/types";

export const runtime = "nodejs";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  if (!token) {
    return fail("Booking not found", 404);
  }

  const now = new Date().toISOString();
  const booking: BookingDTO = {
    id: randomUUID(),
    startAt: now,
    endAt: now,
    status: "cancelled",
    locationId: "00000000-0000-4000-8000-000000000000",
  };

  return ok({ booking });
}
