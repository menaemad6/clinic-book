import { getBookingDetailsById } from "@/features/booking/core/service";
import { createAdminClient } from "@/lib/supabase/admin";

import { sendEmail } from "./sender";
import { bookingEmail } from "./templates";

/**
 * Sends the confirmation exactly once. The `confirmation` reminder row is the
 * idempotency key; email failures are retried once by the sender and then left
 * unsent for an operator to inspect.
 */
export async function sendBookingConfirmation(bookingId: string): Promise<void> {
  const admin = createAdminClient();
  const { data: marker, error: markerError } = await admin
    .from("reminders")
    .select("id, sent_at")
    .eq("booking_id", bookingId)
    .eq("channel", "confirmation")
    .maybeSingle();

  if (markerError) throw markerError;
  if (marker?.sent_at) return;

  const details = await getBookingDetailsById(bookingId);
  if (!details) return;

  if (!details.patientEmail) {
    if (marker) {
      await admin
        .from("reminders")
        .update({ sent_at: new Date().toISOString() })
        .eq("id", marker.id);
    }
    console.warn("Confirmation skipped: booking has no patient email.");
    return;
  }

  const message = bookingEmail(details, "confirmation");
  const result = await sendEmail({
    to: details.patientEmail,
    ...message,
    idempotencyKey: `booking/${bookingId}/confirmation`,
  });

  if (result.sent && marker) {
    await admin
      .from("reminders")
      .update({ sent_at: new Date().toISOString() })
      .eq("id", marker.id);
  }
}
