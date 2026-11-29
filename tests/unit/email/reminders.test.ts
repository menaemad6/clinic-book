import { describe, expect, it } from "vitest";

import { isReminderWindow } from "@/lib/email/reminders";

describe("isReminderWindow", () => {
  const now = new Date("2026-12-07T09:00:00.000Z");

  it("accepts 23 to 25 hours before the appointment", () => {
    expect(isReminderWindow("2026-12-08T08:00:00.000Z", now)).toBe(true);
    expect(isReminderWindow("2026-12-08T10:00:00.000Z", now)).toBe(true);
  });

  it("rejects bookings outside the window", () => {
    expect(isReminderWindow("2026-12-07T12:00:00.000Z", now)).toBe(false);
    expect(isReminderWindow("2026-12-09T12:00:00.000Z", now)).toBe(false);
  });
});
