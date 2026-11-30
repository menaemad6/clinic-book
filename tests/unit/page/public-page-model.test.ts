import { describe, expect, it } from "vitest";

import { groupBookableDoctors } from "@/features/doctor-page/public-page-model";

const doctors = [
  { id: "doctor-1", name: "Dr. Ahmed", specialty: "Cardiology" },
  { id: "doctor-2", name: "Dr. Mona", specialty: null },
];

const locations = [
  { id: "loc-1", doctor_id: "doctor-1", name: "Downtown" },
  { id: "loc-2", doctor_id: "doctor-2", name: "Branch" },
];

const services = [
  { id: "service-1", doctor_id: "doctor-1", name: "Consultation", is_default: false },
  { id: "service-2", doctor_id: "doctor-1", name: "Follow-up", is_default: true },
];

describe("groupBookableDoctors", () => {
  it("prefers the default service and falls back to the first one", () => {
    const result = groupBookableDoctors(doctors, locations, services, []);

    expect(result.bookable[0]?.defaultService?.name).toBe("Follow-up");
    expect(result.bookable[1]?.defaultService).toBeUndefined();
  });

  it("requires a service and a location before a doctor is bookable", () => {
    const result = groupBookableDoctors(doctors, locations, services, []);

    expect(result.bookableItems.map((item) => item.doctor.id)).toEqual(["doctor-1"]);
  });

  it("only exposes doctors with a service to the AI panel", () => {
    const result = groupBookableDoctors(doctors, locations, services, []);

    expect(result.aiDoctors).toEqual([
      {
        id: "doctor-1",
        name: "Dr. Ahmed",
        specialty: "Cardiology",
        serviceName: "Follow-up",
        bookingHref: "#booking-doctor-1",
      },
    ]);
  });

  it("handles missing relations", () => {
    const result = groupBookableDoctors(doctors, null, null, null);

    expect(result.bookableItems).toEqual([]);
    expect(result.aiDoctors).toEqual([]);
  });
});
