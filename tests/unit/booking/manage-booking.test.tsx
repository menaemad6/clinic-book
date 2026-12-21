import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ManageBooking from "@/features/booking/ui/manage-booking";

const details = {
  status: "confirmed" as const,
  startAt: "2026-12-10T09:00:00.000Z",
  endAt: "2026-12-10T09:30:00.000Z",
  doctorName: "Dr. Ahmed Hassan",
  doctorPhone: "+201000000001",
  locationName: "Nasr City Branch",
  locationAddress: "5 Abbas El Akkad, Cairo",
  locationMapUrl: null,
  serviceName: "Consultation",
  durationMin: 30,
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T08:00:00.000Z"));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("ManageBooking", () => {
  it("links confirmed bookings to their calendar download", () => {
    render(
      <ManageBooking
        token="private/token?x"
        doctorId="doctor-1"
        locationId="location-branch"
        initialDetails={details}
      />,
    );

    expect(screen.getByRole("link", { name: "Add to calendar" })).toHaveAttribute(
      "href",
      "/api/bookings/private%2Ftoken%3Fx/calendar",
    );
  });

  it.each(["cancelled", "blocked"] as const)(
    "hides the calendar link for a %s booking",
    (status) => {
      render(
        <ManageBooking
          token="private-token"
          doctorId="doctor-1"
          locationId="location-branch"
          initialDetails={{ ...details, status }}
        />,
      );

      expect(screen.queryByRole("link", { name: "Add to calendar" })).toBeNull();
    },
  );
  it("loads same-location availability and reschedules with the manage token", async () => {
    const newSlot = {
      startAt: "2026-12-11T09:00:00.000Z",
      endAt: "2026-12-11T09:30:00.000Z",
      locationId: "location-branch",
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ slots: [newSlot] }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ booking: { ...newSlot, status: "confirmed" } }),
      });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialDetails={details}
      />,
    );
    fireEvent.change(screen.getByLabelText("New appointment date"), {
      target: { value: "2026-12-11" },
    });
    fireEvent.click(await screen.findByRole("button", { name: /11:00 AM/ }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm new appointment" }));

    expect(await screen.findByText("Your appointment has been rescheduled.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add to calendar" })).toHaveAttribute(
      "href",
      "/api/bookings/private-token/calendar",
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/availability?doctorId=doctor-1&date=2026-12-11",
    );
    expect(fetchMock).toHaveBeenLastCalledWith(
      "/api/bookings/private-token/reschedule",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ startAt: newSlot.startAt }),
      }),
    );
  });

  it("shows a message when the calendar download fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialDetails={details}
      />,
    );
    fireEvent.click(screen.getByRole("link", { name: "Add to calendar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to download the calendar. Please try again.",
    );
    expect(fetchMock).toHaveBeenCalledWith("/api/bookings/private-token/calendar");
  });

  it("shows a closed state for a cancelled booking", () => {
    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialDetails={{ ...details, status: "cancelled" }}
      />,
    );

    expect(screen.getByText("This booking can no longer be changed")).toBeInTheDocument();
    expect(screen.queryByLabelText("New appointment date")).toBeNull();
  });

  it("cancels a confirmed booking through its manage token", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ booking: { status: "cancelled" } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialDetails={details}
      />,
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Cancel appointment" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Confirm cancellation" }));

    expect(await screen.findByText("Your appointment has been cancelled.")).toBeInTheDocument();
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Add to calendar" })).toBeNull();
    expect(fetchMock).toHaveBeenCalledWith("/api/bookings/private-token/cancel", {
      method: "POST",
    });
  });

  it("opens the cancel confirmation directly from a reminder cancel link", () => {
    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialAction="cancel"
        initialDetails={details}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cancel this appointment?" })).toBeInTheDocument();
  });

  it("confirms attendance from a reminder confirm link without changing a cancelled booking", () => {
    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialAction="confirm"
        initialDetails={details}
      />,
    );

    expect(screen.getByText("Your appointment is confirmed.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();

    cleanup();
    render(
      <ManageBooking
        token="private-token"
        doctorId="doctor-1"
        locationId="location-branch"
        initialAction="cancel"
        initialDetails={{ ...details, status: "cancelled" }}
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("This booking can no longer be changed")).toBeInTheDocument();
  });
});
