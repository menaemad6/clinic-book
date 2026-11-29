import { describe, expect, it } from "vitest";

import {
  locationDeleteBlocker,
  locationSchema,
  parseHours,
  profileSchema,
  serviceSchema,
} from "@/features/settings/schemas";

const form = (entries: Record<string, string>) => {
  const data = new FormData();
  Object.entries(entries).forEach(([key, value]) => data.set(key, value));
  return data;
};

describe("profileSchema", () => {
  it("trims and turns empty optional fields into null", () => {
    const parsed = profileSchema.parse({
      name: "  Dr. Sara  ",
      specialty: "Dermatology",
      bio: "",
      photoUrl: "",
      phone: "",
    });
    expect(parsed).toEqual({
      name: "Dr. Sara",
      specialty: "Dermatology",
      bio: null,
      photoUrl: null,
      phone: null,
    });
  });

  it("rejects a missing specialty and a bad photo link", () => {
    const result = profileSchema.safeParse({
      name: "Dr. Sara",
      specialty: "",
      bio: "",
      photoUrl: "not a link",
      phone: "",
    });
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["specialty", "photoUrl"]));
  });
});

describe("serviceSchema", () => {
  it("coerces the duration from the form", () => {
    expect(serviceSchema.parse({ name: "Consultation", durationMin: "45" }).durationMin).toBe(45);
  });

  it("keeps the duration between 5 and 240 minutes", () => {
    expect(serviceSchema.safeParse({ name: "Consultation", durationMin: "4" }).success).toBe(false);
    expect(serviceSchema.safeParse({ name: "Consultation", durationMin: "241" }).success).toBe(
      false,
    );
  });
});

describe("locationSchema", () => {
  it("requires a name and address", () => {
    const result = locationSchema.safeParse({
      name: "",
      address: "",
      mapUrl: "",
      phone: "",
      isDefault: false,
    });
    expect(result.success).toBe(false);
  });
});

describe("parseHours", () => {
  it("returns only the open days", () => {
    const result = parseHours(
      form({
        "open-0": "on",
        "start-0": "10:00",
        "end-0": "17:00",
        "start-1": "09:00",
        "end-1": "12:00",
      }),
    );
    expect(result).toEqual({
      ok: true,
      hours: [{ weekday: 0, startTime: "10:00", endTime: "17:00" }],
    });
  });

  it("rejects an end time before the start time", () => {
    const result = parseHours(form({ "open-2": "on", "start-2": "18:00", "end-2": "09:00" }));
    expect(result).toEqual({
      ok: false,
      errors: { Tuesday: "Tuesday: end time must be after start time" },
    });
  });

  it("needs at least one open day", () => {
    expect(parseHours(form({}))).toEqual({
      ok: false,
      errors: { form: "Open at least one day" },
    });
  });
});

describe("locationDeleteBlocker", () => {
  it("blocks deleting the only location", () => {
    expect(locationDeleteBlocker({ locationCount: 1, futureBookings: 0 })).toMatch(
      /at least one location/,
    );
  });

  it("blocks a location with upcoming bookings", () => {
    expect(locationDeleteBlocker({ locationCount: 2, futureBookings: 3 })).toBe(
      "This location has 3 upcoming bookings. Move or cancel them first.",
    );
  });

  it("allows deleting a spare location with no upcoming bookings", () => {
    expect(locationDeleteBlocker({ locationCount: 2, futureBookings: 0 })).toBeNull();
  });
});
