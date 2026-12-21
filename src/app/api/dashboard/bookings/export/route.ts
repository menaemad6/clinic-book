import { bookingsToCsv, exportFilename } from "@/features/analytics/csv";
import { isDay, MAX_RANGE_DAYS, daysBetween } from "@/features/analytics/range";
import { getDashboardRange, getViewer } from "@/features/dashboard/queries";
import { fail } from "@/server/api/respond";

export const dynamic = "force-dynamic";

/**
 * GET /api/dashboard/bookings/export?from=YYYY-MM-DD&to=YYYY-MM-DD
 * CSV of the signed-in clinic's bookings for clinic days `from`..`to`
 * (inclusive). A doctor gets only their own bookings.
 */
export async function GET(request: Request): Promise<Response> {
  const result = await getViewer();
  if (result.kind === "signed-out") return fail("Sign in to export bookings", 401);
  if (result.kind === "no-tenant") return fail("Your account is not linked to a clinic", 403);

  const params = new URL(request.url).searchParams;
  const from = params.get("from");
  const to = params.get("to");
  if (!isDay(from) || !isDay(to)) return fail("from and to must be dates as YYYY-MM-DD", 400);
  if (from > to) return fail("from must be on or before to", 400);
  if (daysBetween(from, to) + 1 > MAX_RANGE_DAYS) {
    return fail(`Export at most ${MAX_RANGE_DAYS} days at a time`, 400);
  }

  const data = await getDashboardRange(result.viewer, from, to, result.demo);
  // The byte-order mark makes Excel read the file as UTF-8 (Arabic names).
  const body = `\uFEFF${bookingsToCsv(data.bookings, data.doctors)}`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportFilename({ from, to })}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
