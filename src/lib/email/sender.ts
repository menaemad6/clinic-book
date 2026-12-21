import { APP_DOMAIN, APP_NAME } from "@/lib/brand";
import { getServerEnv } from "@/lib/env";

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
};

export type EmailResult = { sent: boolean; skipped?: boolean };

async function sendOnce(message: EmailMessage): Promise<boolean> {
  const { RESEND_API_KEY, EMAIL_FROM } = getServerEnv();
  if (!RESEND_API_KEY) return false;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(message.idempotencyKey ? { "Idempotency-Key": message.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: EMAIL_FROM ?? `${APP_NAME} <no-reply@${APP_DOMAIN}>`,
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider returned ${response.status}`);
  }
  return true;
}

/** Sends once, retries once, and never throws. Missing keys are a logged no-op. */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  try {
    const sent = await sendOnce(message);
    if (!sent) {
      console.warn("Email skipped: RESEND_API_KEY is not set.");
      return { sent: false, skipped: true };
    }
    return { sent: true };
  } catch (firstError: unknown) {
    console.error("Email attempt failed; retrying once.", firstError);
    try {
      return { sent: await sendOnce(message) };
    } catch (secondError: unknown) {
      console.error("Email retry failed.", secondError);
      return { sent: false };
    }
  }
}
