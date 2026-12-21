import { afterEach, describe, expect, it, vi } from "vitest";

import { sendEmail } from "@/lib/email/sender";

const message = {
  to: "patient@example.com",
  subject: "Appointment",
  html: "<p>Confirmed</p>",
  text: "Confirmed",
  idempotencyKey: "booking/test/confirmation",
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("Resend delivery", () => {
  it("reuses the idempotency key when retrying", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("EMAIL_FROM", "Klinic <test@example.com>");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail(message)).toEqual({ sent: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [, options] of fetchMock.mock.calls) {
      expect(options.headers["Idempotency-Key"]).toBe(message.idempotencyKey);
      expect(JSON.parse(options.body).from).toBe("Klinic <test@example.com>");
    }
  });

  it("returns failure after one retry", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    const fetchMock = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail(message)).toEqual({ sent: false });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("skips when the provider key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("RESEND_API_KEY", undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await sendEmail(message)).toEqual({ sent: false, skipped: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
