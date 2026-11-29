import { expect, test } from "@playwright/test";

test.setTimeout(60_000);

const DOCTOR_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const SERVICE_ID = "11111111-0000-4000-8000-0000000000a1";
const LOCATION_ID = "11111111-0000-4000-8000-000000000001";

function nextWeekday(): string {
  const date = new Date();
  for (let i = 0; i < 30; i += 1) {
    date.setUTCDate(date.getUTCDate() + 1);
    const day = date.getUTCDay();
    if (day >= 0 && day <= 4) {
      return date.toISOString().slice(0, 10);
    }
  }
  throw new Error("No weekday found in the next 30 days.");
}

test("availability, booking and conflict handling work end to end", async ({ request }) => {
  const date = nextWeekday();
  const availability = await request.get(
    `/api/availability?doctorId=${DOCTOR_ID}&date=${date}`,
  );
  expect(availability.status()).toBe(200);

  const body = (await availability.json()) as {
    slots: Array<{ startAt: string; endAt: string; locationId: string }>;
  };
  test.skip(body.slots.length === 0, "No seeded slots for the selected date.");

  const slot = body.slots[0]!;
  const booking = {
    doctorId: DOCTOR_ID,
    serviceId: SERVICE_ID,
    locationId: LOCATION_ID,
    startAt: slot.startAt,
    patient: { name: "E2E Patient", phone: "01001234567", age: 30 },
  };

  const created = await request.post("/api/bookings", { data: booking });
  expect(created.status()).toBe(201);
  const createdBody = (await created.json()) as {
    booking: { id: string; status: string };
    manageToken: string;
  };
  expect(createdBody.booking.status).toBe("confirmed");

  const duplicate = await request.post("/api/bookings", { data: booking });
  expect(duplicate.status()).toBe(409);

  const nextSlot = body.slots.find((item) => item.startAt !== slot.startAt);
  if (nextSlot) {
    const rescheduled = await request.post(
      `/api/bookings/${encodeURIComponent(createdBody.manageToken)}/reschedule`,
      { data: { startAt: nextSlot.startAt } },
    );
    expect(rescheduled.status()).toBe(200);
    const rescheduledBody = (await rescheduled.json()) as {
      booking: { startAt: string; status: string };
    };
    expect(rescheduledBody.booking.startAt).toBe(nextSlot.startAt);
  }

  const cancelled = await request.post(
    `/api/bookings/${encodeURIComponent(createdBody.manageToken)}/cancel`,
  );
  expect(cancelled.status()).toBe(200);
  const cancelledBody = (await cancelled.json()) as { booking: { status: string } };
  expect(cancelledBody.booking.status).toBe("cancelled");

  // Two patients race for the same slot. The database must pick exactly one.
  const raceSlot = body.slots[body.slots.length - 1]!;
  const raceBooking = (name: string) => ({
    ...booking,
    startAt: raceSlot.startAt,
    patient: { name, phone: "01001234567", age: 30 },
  });
  const [first, second] = await Promise.all([
    request.post("/api/bookings", { data: raceBooking("Race Patient A") }),
    request.post("/api/bookings", { data: raceBooking("Race Patient B") }),
  ]);
  expect([first.status(), second.status()].sort()).toEqual([201, 409]);

  const winner = first.status() === 201 ? first : second;
  const winnerBody = (await winner.json()) as { manageToken: string };
  await request.post(`/api/bookings/${encodeURIComponent(winnerBody.manageToken)}/cancel`);
});
