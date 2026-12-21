import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import CalendarDownloadLink from "@/features/booking/ui/calendar-download-link";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("CalendarDownloadLink", () => {
  it("downloads a calendar response as an ICS file", async () => {
    vi.useFakeTimers();
    const createObjectURL = vi.fn().mockReturnValue("blob:calendar");
    const revokeObjectURL = vi.fn();
    const originalUrl = URL;
    vi.stubGlobal(
      "URL",
      Object.assign(class extends originalUrl {}, { createObjectURL, revokeObjectURL }),
    );
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const calendar = new Blob(["BEGIN:VCALENDAR"], { type: "text/calendar" });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => "text/calendar; charset=utf-8" },
      blob: async () => calendar,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<CalendarDownloadLink href="/api/bookings/token/calendar" className="link" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("link", { name: "Add to calendar" }));
    });

    expect(fetchMock).toHaveBeenCalledWith("/api/bookings/token/calendar");
    expect(createObjectURL).toHaveBeenCalledWith(calendar);
    expect(click).toHaveBeenCalledOnce();
    expect(click.mock.instances[0]).toHaveProperty("download", "appointment.ics");
    act(() => vi.runAllTimers());
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:calendar");
  });

  it("shows an error when the response is not a calendar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        headers: { get: () => "text/html" },
      }),
    );

    render(<CalendarDownloadLink href="/api/bookings/token/calendar" className="link" />);
    fireEvent.click(screen.getByRole("link", { name: "Add to calendar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to download the calendar. Please try again.",
    );
  });
});
