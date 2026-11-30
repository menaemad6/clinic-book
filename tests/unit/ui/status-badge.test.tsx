import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@once-ui-system/core", () => ({
  Icon: () => <span aria-hidden="true" />,
}));

import { StatusBadge } from "@/components/status-badge";

afterEach(cleanup);

describe("StatusBadge", () => {
  it("renders the known label and tone for a booking status", () => {
    const { container } = render(<StatusBadge status="confirmed" />);

    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("cb-status-success");
  });

  it("falls back to the raw status with a neutral tone", () => {
    const { container } = render(<StatusBadge status="unknown" />);

    expect(screen.getByText("unknown")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("cb-status-neutral");
  });
});
