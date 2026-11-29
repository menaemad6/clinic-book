import { cairoDateTimeLabel } from "@/features/availability/time";
import type { BookingDetails } from "@/features/booking/core/service";

export type EmailKind = "confirmation" | "reminder";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function appBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function manageUrl(token: string, action?: "confirm" | "cancel"): string {
  const url = `${appBaseUrl()}/booking/${encodeURIComponent(token)}`;
  return action ? `${url}?action=${action}` : url;
}

export function bookingEmail(details: BookingDetails, kind: EmailKind) {
  const when = cairoDateTimeLabel(details.startAt);
  const manage = manageUrl(details.manageToken);
  const cancel = manageUrl(details.manageToken, "cancel");
  const confirm = manageUrl(details.manageToken, "confirm");
  const subject =
    kind === "confirmation"
      ? `Appointment confirmed with ${details.doctorName}`
      : `Reminder: ${details.doctorName} on ${when}`;

  const intro =
    kind === "confirmation"
      ? "Your appointment is confirmed."
      : "This is a reminder for your upcoming appointment.";

  const actionLine =
    kind === "reminder"
      ? `<p style="margin:24px 0"><a href="${confirm}" style="background:#1b5a3e;color:#fff;padding:12px 18px;border-radius:12px;text-decoration:none">Confirm</a> &nbsp; <a href="${cancel}" style="color:#98232e">Cancel</a></p>`
      : "";

  const html = `<!doctype html>
<html><body style="font-family:Helvetica,Arial,sans-serif;background:#f7f5f0;padding:24px;color:#0d100f">
  <div style="max-width:560px;margin:0 auto;background:#fffdf9;border:1px solid #dcdfdd;border-radius:14px;padding:28px">
    <p style="font-size:12px;letter-spacing:.14em;color:#7e6438;margin:0 0 8px">CLINICBOOK</p>
    <h1 style="font-size:24px;margin:0 0 16px">${escapeHtml(intro)}</h1>
    <p style="margin:0 0 16px">${escapeHtml(details.serviceName)} with <strong>${escapeHtml(details.doctorName)}</strong></p>
    <table style="border-collapse:collapse;font-size:15px;line-height:1.7">
      <tr><td style="padding:2px 16px 2px 0;color:#494f4b">When</td><td>${escapeHtml(when)}</td></tr>
      <tr><td style="padding:2px 16px 2px 0;color:#494f4b">Where</td><td>${escapeHtml(details.locationName)}<br>${escapeHtml(details.locationAddress)}</td></tr>
      <tr><td style="padding:2px 16px 2px 0;color:#494f4b">Patient</td><td>${escapeHtml(details.patientName)}</td></tr>
    </table>
    ${actionLine}
    <p style="margin:24px 0 8px"><a href="${manage}" style="color:#1b5a3e">Manage this booking</a></p>
    <p style="font-size:12px;color:#7b827e;margin-top:24px">If you did not request this booking, contact the clinic. This email contains no medical information.</p>
  </div>
</body></html>`;

  const text = [
    intro,
    `${details.serviceName} with ${details.doctorName}`,
    `When: ${when}`,
    `Where: ${details.locationName}, ${details.locationAddress}`,
    kind === "reminder" ? `Confirm: ${confirm}\nCancel: ${cancel}` : "",
    `Manage: ${manage}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}
