import { availabilityQuerySchema } from "@/server/api/schemas";
import { failFromZod, ok } from "@/server/api/respond";
import type { Slot } from "@/features/booking/core/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    doctorId: url.searchParams.get("doctorId"),
    date: url.searchParams.get("date"),
  });

  if (!parsed.success) {
    return failFromZod(parsed.error);
  }

  const slots: Slot[] = [];
  return ok({ slots });
}
