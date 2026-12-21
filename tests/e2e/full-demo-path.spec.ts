import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });
test.setTimeout(150_000);

const CAIRO = "Africa/Cairo";
const REMINDER_ADDRESS = "delivered@resend.dev";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} for the E2E suite.`);
  return value;
}

const admin = createClient(
  requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
  requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
  { auth: { persistSession: false, autoRefreshToken: false } },
);

function cairoDateParts(instant: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return { year: value("year"), month: value("month"), day: value("day") };
}

function cairoDate(instant: Date): string {
  const { year, month, day } = cairoDateParts(instant);
  return `${year}-${month}-${day}`;
}

function addDays(date: string, days: number): string {
  const next = new Date(`${date}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

function sameInstant(a: string, b: string): boolean {
  return new Date(a).getTime() === new Date(b).getTime();
}

async function cleanupTenant(slug: string, email: string, patientPhone: string) {
  try {
    const { data: users } = await admin.from("users").select("id").eq("email", email);
    const authIds = (users ?? []).map((row) => row.id as string);
    await admin.from("tenants").delete().eq("slug", slug);
    for (const id of authIds) await admin.auth.admin.deleteUser(id);
    await admin.from("patients").delete().eq("phone", patientPhone);
  } catch (error) {
    console.warn("E2E cleanup warning:", error);
  }
}

async function fillSignup(page: Page, input: {
  ownerName: string;
  email: string;
  practiceName: string;
  slug: string;
}) {
  await page.goto("/signup");
  await page.getByLabel("Full name").fill(input.ownerName);
  await page.getByLabel("Email", { exact: true }).fill(input.email);
  await page.getByLabel("Practice name").fill(input.practiceName);
  await page.locator("#slug").fill(input.slug);
  await expect(page.locator("#slug-status")).toContainText("Subdomain available.", {
    timeout: 15_000,
  });
  await page.locator('input[name="terms"]').check({ force: true });
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL(/\/onboarding/, { timeout: 25_000 });
}

async function addLocation(page: Page, name: string, address: string) {
  await page.locator("#name-new").fill(name);
  await page.locator("#address-new").fill(address);
  await page.getByRole("button", { name: "Add location" }).click();
  await expect(page.getByText(name).first()).toBeVisible({ timeout: 20_000 });
}

async function completeOnboarding(page: Page, input: {
  doctorName: string;
  firstLocation: { name: string; address: string };
  secondLocation: { name: string; address: string };
}) {
  await expect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();
  await page.getByLabel("Doctor name *").fill(input.doctorName);
  await page.getByLabel("Specialty *").fill("General Medicine");
  await page.getByLabel("Short bio (optional)").fill("E2E doctor profile.");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.waitForURL(/step=locations/, { timeout: 20_000 });

  await expect(page.getByRole("heading", { name: "Locations" })).toBeVisible();
  await addLocation(page, input.firstLocation.name, input.firstLocation.address);
  await addLocation(page, input.secondLocation.name, input.secondLocation.address);
  await page.getByRole("link", { name: "Continue to service" }).click();
  await page.waitForURL(/step=service/, { timeout: 20_000 });

  await expect(page.getByRole("heading", { name: "Visit type" })).toBeVisible();
  await page.locator("#service").fill("Consultation");
  await page.locator("#duration").fill("30");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.waitForURL(/step=hours/, { timeout: 20_000 });

  await expect(page.getByRole("heading", { name: "Working hours" })).toBeVisible();
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  for (let weekday = 0; weekday < 7; weekday += 1) {
    await page
      .getByRole("checkbox", { name: dayNames[weekday]!, exact: true })
      .check({ force: true });
    await page.getByRole("textbox", { name: "Opens" }).nth(weekday).fill("00:00");
    await page.getByRole("textbox", { name: "Closes" }).nth(weekday).fill("23:59");
  }
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.waitForURL(/step=publish/, { timeout: 20_000 });

  await expect(page.getByRole("heading", { name: "Publish your page" })).toBeVisible();
  await page.getByRole("button", { name: "Publish page" }).click();
  await expect(page.getByText("Your page is live")).toBeVisible({ timeout: 25_000 });
}

test("signup -> onboarding -> publish -> book -> reschedule -> cancel -> dashboard -> reminder links", async ({
  page,
  request,
}) => {
  const now = Date.now();
  const runId = `e${now.toString(36)}${Math.floor(Math.random() * 1296)
    .toString(36)
    .padStart(2, "0")}`;
  const slug = `e2e-${runId}`.slice(0, 30);
  const email = `e2e.${runId}@example.com`;
  const patientPhone = `010${String(now + Math.floor(Math.random() * 1000)).slice(-8)}`;
  const ownerName = "E2E Owner";
  const practiceName = `E2E Clinic ${runId}`;
  const doctorName = "Dr. E2E Test";
  const patientName = `E2E Patient ${runId}`;
  const firstLocation = { name: "E2E Main Clinic", address: "12 E2E Street, Cairo" };
  const secondLocation = { name: "E2E Branch Clinic", address: "5 E2E Road, Giza" };

  try {
    await fillSignup(page, { ownerName, email, practiceName, slug });
    await completeOnboarding(page, {
      doctorName,
      firstLocation,
      secondLocation,
    });

    // Public page and booking (choose the second location to verify it is stored).
    await page.goto(`/s/${slug}`);
    await expect(page.getByRole("heading", { name: practiceName })).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole("radio", { name: new RegExp(secondLocation.name) }).check();
    const tomorrow = addDays(cairoDate(new Date()), 1);
    await page.locator("#booking-date").fill(tomorrow);
    const bookingSlots = page.locator(".cb-booking-slot");
    await expect(bookingSlots.first()).toBeVisible({ timeout: 20_000 });
    await expect(bookingSlots.nth(1)).toBeVisible({ timeout: 20_000 });
    await bookingSlots.first().click();
    await page.locator("#patient-name").fill(patientName);
    await page.locator("#patient-phone").fill(patientPhone);
    await page.locator("#patient-age").fill("32");
    await page.locator("#patient-email").fill(REMINDER_ADDRESS);
    await page.getByRole("button", { name: "Confirm booking" }).click();
    await expect(page.getByRole("heading", { name: "Your appointment is confirmed." })).toBeVisible({
      timeout: 25_000,
    });
    await expect(
      page.locator(".cb-booking-success").getByText(secondLocation.address),
    ).toBeVisible();
    const manageHref = await page.getByRole("link", { name: "Manage your booking" }).getAttribute("href");
    expect(manageHref).toBeTruthy();
    const manageToken = decodeURIComponent(manageHref!.split("/booking/")[1]!);
    expect(manageToken.length).toBeGreaterThan(10);

    const { data: booking, error: bookingError } = await admin
      .from("bookings")
      .select("id, doctor_id, location_id, start_at, end_at, status, manage_token")
      .eq("manage_token", manageToken)
      .single();
    expect(bookingError).toBeNull();
    expect(booking?.status).toBe("confirmed");
    expect(booking?.location_id).toBeTruthy();

    const { data: chosenLocation } = await admin
      .from("locations")
      .select("id, name")
      .eq("tenant_id", (await admin.from("tenants").select("id").eq("slug", slug).single()).data!.id)
      .eq("name", secondLocation.name)
      .single();
    expect(booking?.location_id).toBe(chosenLocation?.id);

    const { data: reminderRows } = await admin
      .from("reminders")
      .select("channel, scheduled_at, sent_at")
      .eq("booking_id", booking!.id);
    expect(reminderRows?.map((row) => row.channel).sort()).toEqual(["confirmation", "email"]);

    // Manage page: reschedule to another free slot, then confirm the old slot frees up.
    await page.goto(`/booking/${encodeURIComponent(manageToken)}`);
    await expect(page.getByRole("heading", { name: "Manage your booking" })).toBeVisible();
    await expect(page.getByText("Confirmed").first()).toBeVisible();
    await expect(page.getByText(secondLocation.address).first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    await page.locator("#manage-date").fill(tomorrow);
    const manageSlots = page.locator(".cb-manage-slots .cb-booking-slot");
    await expect(manageSlots.first()).toBeVisible({ timeout: 20_000 });
    await manageSlots.first().click();
    await page.getByRole("button", { name: "Confirm new appointment" }).click();
    await expect(page.getByText("Your appointment has been rescheduled.")).toBeVisible({
      timeout: 20_000,
    });

    const { data: rescheduled } = await admin
      .from("bookings")
      .select("start_at, end_at")
      .eq("id", booking!.id)
      .single();
    expect(sameInstant(rescheduled?.start_at ?? "", booking!.start_at)).toBe(false);

    const availabilityAfterReschedule = await request.get(
      `/api/availability?doctorId=${booking!.doctor_id}&date=${tomorrow}`,
    );
    expect(availabilityAfterReschedule.ok()).toBeTruthy();
    const afterRescheduleBody = (await availabilityAfterReschedule.json()) as {
      slots: Array<{ startAt: string; locationId: string }>;
    };
    expect(
      afterRescheduleBody.slots.some(
        (slot) =>
          sameInstant(slot.startAt, booking!.start_at) &&
          slot.locationId === booking!.location_id,
      ),
    ).toBe(true);
    expect(
      afterRescheduleBody.slots.some(
        (slot) =>
          sameInstant(slot.startAt, rescheduled!.start_at) &&
          slot.locationId === booking!.location_id,
      ),
    ).toBe(false);

    // Reminder flow: move the booking to a real slot 23-25h ahead, run the protected cron,
    // verify exactly one reminder was sent, then use the confirmation and cancellation links.
    const reminderWindowStart = new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString();
    const reminderWindowEnd = new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString();
    const reminderDate = cairoDate(new Date(Date.now() + 24 * 60 * 60 * 1000));
    const availabilityForReminder = await request.get(
      `/api/availability?doctorId=${booking!.doctor_id}&date=${reminderDate}`,
    );
    const reminderSlots = (
      (await availabilityForReminder.json()) as {
        slots: Array<{ startAt: string; endAt: string; locationId: string }>;
      }
    ).slots.filter(
      (slot) =>
        slot.locationId === booking!.location_id &&
        new Date(slot.startAt).getTime() >= new Date(reminderWindowStart).getTime() &&
        new Date(slot.startAt).getTime() <= new Date(reminderWindowEnd).getTime(),
    );
    expect(reminderSlots.length).toBeGreaterThan(0);
    const reminderSlot = reminderSlots[0]!;

    const { error: moveError } = await admin
      .from("bookings")
      .update({ start_at: reminderSlot.startAt, end_at: reminderSlot.endAt })
      .eq("id", booking!.id);
    expect(moveError).toBeNull();
    const reminderScheduledAt = new Date(
      new Date(reminderSlot.startAt).getTime() - 24 * 60 * 60 * 1000,
    ).toISOString();
    const { error: scheduleError } = await admin
      .from("reminders")
      .update({
        scheduled_at: reminderScheduledAt,
        sent_at: null,
      })
      .eq("booking_id", booking!.id)
      .eq("channel", "email");
    expect(scheduleError).toBeNull();

    const cronSecret = process.env.CRON_SECRET ?? "e2e-cron-secret";
    const cronResponse = await request.get("/api/cron/reminders", {
      headers: { Authorization: `Bearer ${cronSecret}` },
    });
    expect(cronResponse.status()).toBe(200);
    const cronBody = (await cronResponse.json()) as { sent: number; failed: number };
    expect(cronBody.sent).toBeGreaterThanOrEqual(1);
    expect(cronBody.failed).toBe(0);

    const { data: reminded } = await admin
      .from("reminders")
      .select("sent_at")
      .eq("booking_id", booking!.id)
      .eq("channel", "email")
      .single();
    expect(reminded?.sent_at).not.toBeNull();

    // Second cron run must not send the same reminder again.
    const cronAgain = await request.get("/api/cron/reminders", {
      headers: { Authorization: `Bearer ${cronSecret}` },
    });
    expect(cronAgain.status()).toBe(200);
    const cronAgainBody = (await cronAgain.json()) as { sent: number };
    expect(cronAgainBody.sent).toBe(0);

    // Reminder "Confirm" link opens the manage page in confirmed state.
    await page.goto(`/booking/${encodeURIComponent(manageToken)}?action=confirm`);
    await expect(page.getByText("Your appointment is confirmed.")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Reminder "Cancel" link opens the cancellation confirmation directly and cancels.
    await page.goto(`/booking/${encodeURIComponent(manageToken)}?action=cancel`);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Confirm cancellation" }).click();
    await expect(page.getByText("Your appointment has been cancelled.")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText("This booking can no longer be changed")).toBeVisible();

    const { data: cancelled } = await admin
      .from("bookings")
      .select("status")
      .eq("id", booking!.id)
      .single();
    expect(cancelled?.status).toBe("cancelled");

    // Cancelling frees both the rescheduled slot and the slot moved to for the reminder.
    const availabilityAfterCancel = await request.get(
      `/api/availability?doctorId=${booking!.doctor_id}&date=${reminderDate}`,
    );
    expect(availabilityAfterCancel.ok()).toBeTruthy();
    const afterCancelBody = (await availabilityAfterCancel.json()) as {
      slots: Array<{ startAt: string; locationId: string }>;
    };
    expect(
      afterCancelBody.slots.some(
        (slot) =>
          sameInstant(slot.startAt, reminderSlot.startAt) &&
          slot.locationId === booking!.location_id,
      ),
    ).toBe(true);

    // Dashboard shows the booking (cancelled) on the correct Cairo day for this tenant.
    await page.goto(`/dashboard?date=${cairoDate(new Date(reminderSlot.startAt))}`);
    await expect(page.getByText(patientName).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("Cancelled").first()).toBeVisible();
  } finally {
    await cleanupTenant(slug, email, patientPhone);
  }
});
