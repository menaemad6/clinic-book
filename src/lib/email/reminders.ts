import { getBookingDetailsById } from "@/features/booking/core/service";
import { createAdminClient } from "@/lib/supabase/admin";

import { sendEmail } from "./sender";
import { bookingEmail } from "./templates";

const HOUR = 60 * 60_000;

export function isReminderWindow(startAt: Date | string, now = new Date()): boolean {
  const start = typeof startAt === "string" ? new Date(startAt) : startAt;
  const diff = start.getTime() - now.getTime();
  return diff >= 23 * HOUR && diff <= 25 * HOUR;
}

export type ReminderRun = { checked: number; sent: number; skipped: number; failed: number };

export async function sendDueReminders(now = new Date()): Promise<ReminderRun> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("reminders")
    .select("id, booking_id, bookings!inner(status, start_at)")
    .eq("channel", "email")
    .is("sent_at", null)
    .lte("scheduled_at", new Date(now.getTime() + HOUR).toISOString())
    .gte("scheduled_at", new Date(now.getTime() - HOUR).toISOString())
    .limit(100);

  if (error) throw error;

  const result: ReminderRun = { checked: 0, sent: 0, skipped: 0, failed: 0 };

  for (const row of data ?? []) {
    result.checked += 1;
    const booking = Array.isArray(row.bookings) ? row.bookings[0] : row.bookings;
    if (!booking || booking.status !== "confirmed" || !isReminderWindow(booking.start_at, now)) {
      await admin.from("reminders").update({ sent_at: now.toISOString() }).eq("id", row.id);
      result.skipped += 1;
      continue;
    }

    const details = await getBookingDetailsById(row.booking_id as string);
    if (!details || !details.patientEmail) {
      await admin.from("reminders").update({ sent_at: now.toISOString() }).eq("id", row.id);
      result.skipped += 1;
      continue;
    }

    const message = bookingEmail(details, "reminder");
    const sent = await sendEmail({
      to: details.patientEmail,
      ...message,
      idempotencyKey: `booking/${row.booking_id}/reminder`,
    });
    if (sent.sent) {
      await admin.from("reminders").update({ sent_at: now.toISOString() }).eq("id", row.id);
      result.sent += 1;
    } else {
      result.failed += 1;
    }
  }

  return result;
}
