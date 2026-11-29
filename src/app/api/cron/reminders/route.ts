import { sendDueReminders } from "@/lib/email/reminders";
import { fail, ok } from "@/server/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  if (secret && authorization !== `Bearer ${secret}`) {
    return fail("Unauthorized", 401);
  }
  if (!secret && process.env.NODE_ENV === "production") {
    return fail("Reminder job is not configured.", 503);
  }

  try {
    const result = await sendDueReminders();
    return ok(result);
  } catch (error: unknown) {
    console.error("Reminder job failed", error);
    return fail("Reminder job failed.", 500);
  }
}
