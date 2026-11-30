/* eslint-disable @next/next/no-img-element */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

vi.mock("@once-ui-system/core", () => ({
  Button: ({ children, href }: { children?: React.ReactNode; href?: string }) => (
    <a href={href}>{children}</a>
  ),
  Column: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Grid: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Heading: ({ children, as = "h2" }: { children?: React.ReactNode; as?: React.ElementType }) => {
    const Tag = as;
    return <Tag>{children}</Tag>;
  },
  Text: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

import { UseCaseGrid } from "@/features/landing/components/UseCaseGrid";

afterEach(cleanup);

describe("UseCaseGrid", () => {
  it("renders the four clinic use cases with their images", () => {
    render(<UseCaseGrid />);

    expect(
      screen.getByRole("heading", { name: "One booking link for every kind of clinic." }),
    ).toBeInTheDocument();

    for (const title of [
      "Solo doctors",
      "Multi-location clinics",
      "Front desk teams",
      "Patients",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }

    for (const alt of [
      /clinic booking page/i,
      /date and time picker/i,
      /clinic dashboard day view/i,
      /booking confirmation card/i,
    ]) {
      expect(screen.getByAltText(alt)).toBeInTheDocument();
    }
  });
});
