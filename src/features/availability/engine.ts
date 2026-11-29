import type { Slot } from "@/features/booking/core/types";

import { cairoTimeToUtc, weekdayOf } from "./time";

export const BUFFER_MINUTES = 5;

export type WorkingHourRow = {
  locationId: string | null;
  weekday: number;
  startTime: string;
  endTime: string;
};

export type BookedRange = {
  startAt: string | Date;
  endAt: string | Date;
};

export type GenerateSlotsInput = {
  date: string;
  now: Date;
  durationMin: number;
  bufferMin?: number;
  locationIds: string[];
  workingHours: WorkingHourRow[];
  timeOff?: boolean;
  bookings: BookedRange[];
};

type Interval = { start: number; end: number };

const asInterval = (range: BookedRange): Interval => ({
  start: new Date(range.startAt).getTime(),
  end: new Date(range.endAt).getTime(),
});

/** Slots are generated per location from the doctor's weekly hours. */
export function generateSlots({
  date,
  now,
  durationMin,
  bufferMin = BUFFER_MINUTES,
  locationIds,
  workingHours,
  timeOff = false,
  bookings,
}: GenerateSlotsInput): Slot[] {
  if (timeOff || durationMin <= 0) return [];

  const weekday = weekdayOf(date);
  const durationMs = durationMin * 60_000;
  const bufferMs = bufferMin * 60_000;
  const booked = bookings.map(asInterval).filter((range) => range.end > range.start);
  const nowMs = now.getTime();
  const slots: Slot[] = [];

  for (const locationId of locationIds) {
    const specific = workingHours.filter(
      (row) => row.locationId === locationId && row.weekday === weekday,
    );
    const shared = workingHours.filter(
      (row) => row.locationId === null && row.weekday === weekday,
    );
    const rows = specific.length > 0 ? specific : shared;

    for (const row of rows) {
      const open = cairoTimeToUtc(date, row.startTime).getTime();
      const close = cairoTimeToUtc(date, row.endTime).getTime();
      if (close <= open) continue;

      for (let start = open; start + durationMs + bufferMs <= close; start += durationMs + bufferMs) {
        const end = start + durationMs;
        if (start < nowMs) continue;

        const overlaps = booked.some(
          (range) => start < range.end + bufferMs && end + bufferMs > range.start,
        );
        if (overlaps) continue;

        slots.push({
          startAt: new Date(start).toISOString(),
          endAt: new Date(end).toISOString(),
          locationId,
        });
      }
    }
  }

  return slots.sort((a, b) =>
    a.startAt === b.startAt
      ? a.locationId.localeCompare(b.locationId)
      : a.startAt.localeCompare(b.startAt),
  );
}

export function findSlot(
  slots: Slot[],
  startAt: string,
  locationId: string,
): Slot | undefined {
  const wanted = new Date(startAt).getTime();
  return slots.find(
    (slot) => new Date(slot.startAt).getTime() === wanted && slot.locationId === locationId,
  );
}
