import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/ai/chat", () => ({
  chatWithClinic: vi.fn(async () => ({
    reply: "We are located at 12 Tahrir St, Cairo.",
    suggestedDoctorId: null,
    emergency: false,
  })),
}));

import { chatWithClinic } from "@/features/ai/chat";
import { POST as chat } from "@/app/api/ai/chat/route";

const tenantId = "00000000-0000-4000-8000-000000000000";

function requestWith(body: unknown) {
  return new Request("http://localhost/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "chat-route-test" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/ai/chat", () => {
  it("validates the body and returns the clinic reply", async () => {
    const response = await chat(
      requestWith({
        tenantId,
        messages: [{ role: "user", content: "Where are you located?" }],
      }),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      reply: "We are located at 12 Tahrir St, Cairo.",
      suggestedDoctorId: null,
      emergency: false,
    });
    expect(chatWithClinic).toHaveBeenCalledWith(tenantId, [
      { role: "user", content: "Where are you located?" },
    ]);
  });

  it("rejects invalid chat payloads", async () => {
    const response = await chat(
      requestWith({ tenantId, messages: [{ role: "user", content: "   " }] }),
    );
    expect(response.status).toBe(400);
  });

  it("returns a safe fallback and logs when chat fails", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.mocked(chatWithClinic).mockRejectedValueOnce(new Error("database down"));

    const response = await chat(
      requestWith({
        tenantId,
        messages: [{ role: "user", content: "Where are you located?" }],
      }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { reply: string; emergency: boolean };
    expect(body.reply).toContain("clinic assistant is unavailable");
    expect(body.emergency).toBe(false);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });
});
