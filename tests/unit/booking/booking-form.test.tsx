
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BookingForm from "@/features/booking/ui/booking-form";

const locations = [
  { id: "location-default", name: "Downtown Clinic", address: "12 Tahrir St, Cairo" },
  { id: "location-branch", name: "Nasr City Branch", address: "5 Abbas El Akkad, Cairo" },
];

const appointmentDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

const slot = {
  startAt: `${appointmentDate}T09:00:00.000Z`,
  endAt: `${appointmentDate}T09:30:00.000Z`,
  locationId: "location-branch",
};

const props = {
  doctorId: "doctor-1",
  doctorName: "Dr. Ahmed Hassan",
  serviceId: "service-1",
  locations,
};

beforeEach(() => {
  // Freeze only Date so relative date validation (min=today) stays deterministic.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T08:00:00.000Z"));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("BookingForm", () => {
  it("books the selected location and confirms its details and manage link", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ slots: [slot] }) })
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          booking: { id: "booking-1", startAt: slot.startAt },
          manageToken: "private-token",
        }),
      });

    vi.stubGlobal("fetch", fetchMock);

    render(<BookingForm {...props} />);

    fireEvent.click(screen.getByLabelText(/Nasr City Branch/));

    fireEvent.change(screen.getByLabelText("Appointment date"), {
      target: { value: appointmentDate },
    });

    fireEvent.click(await screen.findByRole("button", { name: /11:00 AM/ }));

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Sara Ali" },
    });

    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "01001234567" },
    });

    fireEvent.change(screen.getByLabelText("Age"), {
      target: { value: "30" },
    });

    fireEvent.change(screen.getByLabelText("Email (optional)"), {
      target: { value: "sara@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Confirm booking" }));

    expect(await screen.findByText("Your appointment is confirmed.")).toBeInTheDocument();
    expect(screen.getByText("Dr. Ahmed Hassan")).toBeInTheDocument();
    expect(screen.getByText(/5 Abbas El Akkad, Cairo/)).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Manage your booking" })).toHaveAttribute(
      "href",
      "/booking/private-token",
    );

    expect(screen.getByRole("link", { name: "Add to Calendar" })).toHaveAttribute(
      "href",
      "/api/bookings/private-token/calendar",
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    expect(JSON.parse(fetchMock.mock.calls[1]![1]!.body as string)).toMatchObject({
      doctorId: props.doctorId,
      serviceId: props.serviceId,
      locationId: "location-branch",
      startAt: slot.startAt,
      patient: { email: "sara@example.com" },
    });
  });

  it("refreshes availability and explains a slot conflict", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ slots: [slot] }) })
      .mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({ message: "This time was just taken." }),
      })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ slots: [] }) });

    vi.stubGlobal("fetch", fetchMock);

    render(<BookingForm {...props} />);

    fireEvent.click(screen.getByLabelText(/Nasr City Branch/));

    fireEvent.change(screen.getByLabelText("Appointment date"), {
      target: { value: appointmentDate },
    });

    fireEvent.click(await screen.findByRole("button", { name: /11:00 AM/ }));

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Sara Ali" },
    });

    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "01001234567" },
    });

    fireEvent.change(screen.getByLabelText("Age"), {
      target: { value: "30" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Confirm booking" }));

    expect(await screen.findByText(/This time was just taken/)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2]![0]).toContain("/api/availability?");
  });
});
