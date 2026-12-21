import { createBookingCalendar } from "@/features/booking/core/calendar";
import { getBookingDetails } from "@/features/booking/core/service";
import { fail } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: Context) {
  const { token } = await context.params;

  try {
    const details = await getBookingDetails(token);
    if (!details) return fail("Booking not found.", 404);

    if (details.status === "cancelled") {
      return fail("This booking is cancelled and has no active calendar event.", 409);
    }
    if (details.status === "blocked") {
      return fail("This booking cannot be exported to a calendar.", 409);
    }

    const calendar = createBookingCalendar({
      id: details.id,
      status: "confirmed",
      startAt: details.startAt,
      endAt: details.endAt,
      doctorName: details.doctorName,
      locationName: details.locationName,
      locationAddress: details.locationAddress,
      serviceName: details.serviceName,
    });

    return new Response(calendar, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="appointment.ics"',
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error: unknown) {
    console.error("Calendar export failed", error);
    return fail("Could not export this booking. Please try again.", 500);
  }
}
