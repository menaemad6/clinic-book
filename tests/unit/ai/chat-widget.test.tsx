import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AiChatWidget, type ChatDoctorOption } from "@/features/ai/AiChatWidget";

const doctors: ChatDoctorOption[] = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "Dr. Ahmed Hassan",
    specialty: "Dermatology",
    serviceName: "Consultation",
    bookingHref: "#booking-doctor-1",
  },
];

function mockChatResponse(payload: unknown, ok = true) {
  const fetchMock = vi.fn(async () => ({ ok, json: async () => payload }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function openWidget() {
  render(
    <AiChatWidget
      tenantId="tenant-1"
      clinicName="Dr. Ahmed Clinic"
      doctors={doctors}
      typeSpeedMs={0}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Ask Klinic" }));
}

async function ask(question: string) {
  await userEvent.type(screen.getByLabelText("Ask a question"), question);
  await userEvent.click(screen.getByRole("button", { name: "Send message" }));
}

beforeEach(() => {
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    value: vi.fn(),
    writable: true,
    configurable: true,
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AiChatWidget", () => {
  it("opens as a floating clinic assistant with quick prompts, disclaimer and close button", async () => {
    render(
      <AiChatWidget
        tenantId="tenant-1"
        clinicName="Dr. Ahmed Clinic"
        doctors={doctors}
        typeSpeedMs={0}
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Ask Klinic" }));

    expect(
      screen.getByRole("dialog", { name: /Dr\. Ahmed Clinic clinic assistant/i }),
    ).toBeVisible();
    expect(screen.getByText(/Hi! I'm the Dr\. Ahmed Clinic clinic assistant/i)).toBeVisible();
    expect(screen.getByRole("button", { name: "Where are you located?" })).toBeVisible();
    expect(
      screen.getByText(/This is a booking assistant, not a diagnosis\. See the doctor\./),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");

    await userEvent.click(screen.getByRole("button", { name: "Where are you located?" }));
    expect(screen.getByLabelText("Ask a question")).toHaveValue("Where are you located?");

    await userEvent.click(screen.getByRole("button", { name: "Close assistant" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("sends the last user question to /api/ai/chat and shows the reply, doctor card and CTA", async () => {
    const fetchMock = mockChatResponse({
      reply: "We are located at 12 Tahrir St, Cairo.",
      suggestedDoctorId: doctors[0].id,
      emergency: false,
    });
    await openWidget();
    await ask("Where are you located?");

    expect(await screen.findByText("We are located at 12 Tahrir St, Cairo.")).toBeVisible();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/ai/chat");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      tenantId: "tenant-1",
      messages: [{ role: "user", content: "Where are you located?" }],
    });

    expect(screen.getByText("Dr. Ahmed Hassan")).toBeVisible();
    expect(screen.getByRole("link", { name: "Book this" })).toHaveAttribute(
      "href",
      "#booking-doctor-1",
    );
    expect(screen.getByText(/This is a booking assistant, not a diagnosis/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "How do I book an appointment?" })).toBeNull();
  });

  it("shows a typing indicator while waiting for the server", async () => {
    let resolveFetch: (value: unknown) => void = () => undefined;
    const pending = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    vi.stubGlobal("fetch", vi.fn(() => pending));
    await openWidget();
    await ask("What are your opening hours?");

    expect(await screen.findByRole("status", { name: "Assistant is typing" })).toBeVisible();

    resolveFetch({
      ok: true,
      json: async () => ({
        reply: "We are open Monday 09:00-17:00.",
        suggestedDoctorId: null,
        emergency: false,
      }),
    });
    expect(await screen.findByText("We are open Monday 09:00-17:00.")).toBeVisible();
    expect(screen.queryByRole("status", { name: "Assistant is typing" })).toBeNull();
  });

  it("animates the reply when typeSpeedMs is greater than zero", async () => {
    mockChatResponse({
      reply: "Yes, same-day booking is available.",
      suggestedDoctorId: null,
      emergency: false,
    });
    render(
      <AiChatWidget
        tenantId="tenant-1"
        clinicName="Dr. Ahmed Clinic"
        doctors={doctors}
        typeSpeedMs={1}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Ask Klinic" }));
    await ask("Can I book today?");

    await waitFor(
      () => expect(screen.getByText("Yes, same-day booking is available.")).toBeVisible(),
      { timeout: 3000 },
    );
  });

  it("shows the emergency banner with no booking button", async () => {
    mockChatResponse({
      reply: "Go to the nearest emergency room now. Do not wait for a booking.",
      suggestedDoctorId: doctors[0].id,
      emergency: true,
    });
    await openWidget();
    await ask("I have severe chest pain");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Go to the nearest emergency room now/);
    expect(screen.queryByRole("link", { name: "Book this" })).toBeNull();
  });

  it("shows a safe message when the chat request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, json: async () => ({ error: "down" }) })),
    );
    await openWidget();
    await ask("Where are you located?");

    expect(
      await screen.findByText(/Sorry — I could not reach the clinic assistant just now/),
    ).toBeVisible();
    expect(screen.getByLabelText("Ask a question")).toBeEnabled();
  });
});
