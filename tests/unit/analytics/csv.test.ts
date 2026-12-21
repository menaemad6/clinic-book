import { describe, expect, it } from "vitest";

import { bookingsToCsv, csvCell, exportFilename, toCsv } from "@/features/analytics/csv";
import type { DashboardBooking } from "@/features/dashboard/types";

describe("csvCell", () => {
  it("leaves plain values alone", () => {
    expect(csvCell("Mona Ali")).toBe("Mona Ali");
    expect(csvCell(34)).toBe("34");
  });

  it("quotes commas, quotes and line breaks", () => {
    expect(csvCell("Ali, Mona")).toBe('"Ali, Mona"');
    expect(csvCell('Dr. "Sam"')).toBe('"Dr. ""Sam"""');
    expect(csvCell("line\nbreak")).toBe('"line\nbreak"');
  });

  it("neutralises cells a spreadsheet would run as a formula", () => {
    expect(csvCell('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"');
    expect(csvCell("+201000000000")).toBe("'+201000000000");
    expect(csvCell("-2+3")).toBe("'-2+3");
    expect(csvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvCell("\tcmd")).toBe("'\tcmd");
  });
});

describe("toCsv", () => {
  it("joins rows with CRLF and ends with one", () => {
    expect(
      toCsv([
        ["a", "b"],
        [1, 2],
      ]),
    ).toBe("a,b\r\n1,2\r\n");
  });
});

const booking = (overrides: Partial<DashboardBooking>): DashboardBooking => ({
  id: "b",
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
  ...overrides,
});

describe("bookingsToCsv", () => {
  it("writes the header and one row per booking in Cairo time, oldest first, without blocks", () => {
    const csv = bookingsToCsv(
      [
        booking({
          id: "2",
          startAt: "2026-12-17T07:15:00Z",
          patientName: "=cmd",
          status: "cancelled",
        }),
        booking({ id: "1" }),
        booking({ id: "3", status: "blocked", patientName: "Blocked" }),
      ],
      [{ id: "doc-1", name: "Dr. Ahmed", specialty: null }],
    );

    expect(csv.split("\r\n")).toEqual([
      "Date,Time,Patient name,Phone,Age,Doctor,Service,Location,Status",
      "2026-12-16,10:00,Mona Ali,01001234567,34,Dr. Ahmed,Consultation,Downtown,confirmed",
      "2026-12-17,09:15,'=cmd,01001234567,34,Dr. Ahmed,Consultation,Downtown,cancelled",
      "",
    ]);
  });
});

describe("exportFilename", () => {
  it("names the range", () => {
    expect(exportFilename({ from: "2026-12-01", to: "2026-12-31" })).toBe(
      "klinic-bookings-2026-12-01-to-2026-12-31.csv",
    );
  });
});
