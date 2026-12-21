import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/dashboard/bookings/export/route";
import { getDashboardRange, getViewer, type ViewerResult } from "@/features/dashboard/queries";

vi.mock("@/features/dashboard/queries", () => ({
  getViewer: vi.fn(),
  getDashboardRange: vi.fn(),
}));

const viewerResult = vi.mocked(getViewer);
const range = vi.mocked(getDashboardRange);

const doctorViewer: ViewerResult = {
  kind: "ok",
  demo: false,
  viewer: { userId: "u", tenantId: "t-1", role: "doctor", doctorId: "doc-1" },
};

const get = (query: string) =>
  GET(new Request(`http://localhost/api/dashboard/bookings/export${query}`));

beforeEach(() => {
  vi.clearAllMocks();
  range.mockResolvedValue({
    doctors: [{ id: "doc-1", name: "Dr. Ahmed", specialty: null }],
    locations: [],
    bookings: [
      {
        id: "b-1",
        doctorId: "doc-1",
        locationId: "loc-1",
        locationName: "Downtown",
        serviceName: "Consultation",
        patientName: "Mona Ali",
        phone: "01001234567",
        age: 34,
        startAt: "2026-12-16T08:00:00Z",
        endAt: "2026-12-16T08:30:00Z",
        status: "confirmed",
      },
    ],
  });
});

describe("GET /api/dashboard/bookings/export", () => {
  it("rejects a signed-out request", async () => {
    viewerResult.mockResolvedValue({ kind: "signed-out" });
    const response = await get("?from=2026-12-01&to=2026-12-31");
    expect(response.status).toBe(401);
    expect(range).not.toHaveBeenCalled();
  });

  it("rejects an account with no clinic", async () => {
    viewerResult.mockResolvedValue({ kind: "no-tenant" });
    expect((await get("?from=2026-12-01&to=2026-12-31")).status).toBe(403);
  });

  it("rejects missing, reversed or over-long ranges", async () => {
    viewerResult.mockResolvedValue(doctorViewer);
    expect((await get("?from=2026-12-01")).status).toBe(400);
    expect((await get("?from=2026-12-31&to=2026-12-01")).status).toBe(400);
    expect((await get("?from=2025-01-01&to=2026-12-31")).status).toBe(400);
    expect(range).not.toHaveBeenCalled();
  });

  it("downloads the viewer's bookings as a CSV attachment", async () => {
    viewerResult.mockResolvedValue(doctorViewer);
    const response = await get("?from=2026-12-01&to=2026-12-31");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/csv; charset=utf-8");
    expect(response.headers.get("content-disposition")).toBe(
      'attachment; filename="klinic-bookings-2026-12-01-to-2026-12-31.csv"',
    );
    expect(range).toHaveBeenCalledWith(doctorViewer.viewer, "2026-12-01", "2026-12-31", false);

    const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(await response.arrayBuffer());
    expect(text.charCodeAt(0)).toBe(0xfeff);
    expect(text.slice(1).split("\r\n")).toEqual([
      "Date,Time,Patient name,Phone,Age,Doctor,Service,Location,Status",
      "2026-12-16,10:00,Mona Ali,01001234567,34,Dr. Ahmed,Consultation,Downtown,confirmed",
      "",
    ]);
  });
});
