import { getAvailability } from "@/features/availability/data";
import { availabilityQuerySchema } from "@/server/api/schemas";
import { failFromZod, fail, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    doctorId: url.searchParams.get("doctorId"),
    date: url.searchParams.get("date"),
  });

  if (!parsed.success) return failFromZod(parsed.error);

  try {
    const result = await getAvailability(parsed.data.doctorId, parsed.data.date);
    if (!result.ok) return fail(result.error.message, result.error.status);
    return ok({ slots: result.value.slots });
  } catch (error: unknown) {
    console.error("Availability failed", error);
    return fail("Could not load availability. Please try again.", 500);
  }
}
