import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@once-ui-system/core", () => ({
  Button: ({ children, href, onClick, loading }: { children?: React.ReactNode; href?: string; onClick?: () => void; loading?: boolean }) =>
    href ? <a href={href}>{children}</a> : <button onClick={onClick} disabled={loading}>{children}</button>,
  Column: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Row: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Heading: ({ children }: { children?: React.ReactNode }) => <h3>{children}</h3>,
  Text: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));
import { AiSuggestionPanel } from "@/features/ai/AiSuggestionPanel";

const doctors = [
  {
    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    name: "Dr. Ahmed Hassan",
    specialty: "Cardiology",
    serviceName: "Consultation",
    bookingHref: "#booking-dr-ahmed",
  },
];

function mockSuggestion(payload: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => payload })),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("AiSuggestionPanel", () => {
  it("shows the emergency banner and no booking button", async () => {
    mockSuggestion({
      doctorId: null,
      urgency: "emergency",
      reason: "This sounds like an emergency.",
    });

    render(<AiSuggestionPanel tenantId="tenant-id" doctors={doctors} />);
    await userEvent.type(screen.getByLabelText("What brings you in?"), "severe chest pain");
    await userEvent.click(screen.getByRole("button", { name: "Suggest a doctor" }));

    expect(await screen.findByText(/Go to the nearest emergency room now/)).toBeVisible();
    expect(screen.queryByRole("link", { name: "Book this" })).toBeNull();
  });

  it("shows the suggested doctor and the disclaimer", async () => {
    mockSuggestion({
      doctorId: doctors[0].id,
      urgency: "soon",
      reason: "A cardiology consultation fits this description.",
    });

    render(<AiSuggestionPanel tenantId="tenant-id" doctors={doctors} />);
    await userEvent.type(screen.getByLabelText("What brings you in?"), "heart palpitations");
    await userEvent.click(screen.getByRole("button", { name: "Suggest a doctor" }));

    expect(await screen.findByText("Dr. Ahmed Hassan")).toBeVisible();
    expect(screen.getByText("See soon")).toBeVisible();
    expect(screen.getByText(/This is a booking suggestion, not a diagnosis/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Book this" })).toHaveAttribute(
      "href",
      "#booking-dr-ahmed",
    );
  });
});
