import type { DashboardBooking, DashboardDay, DashboardDoctor, Viewer } from "./types";

/**
 * Keep only what the viewer may see. RLS already enforces this on the server;
 * this is the second guard so the UI never shows another doctor's day.
 */
export function scopeToViewer(day: DashboardDay, viewer: Viewer): DashboardDay {
  if (viewer.role !== "doctor") return day;
  const own = viewer.doctorId;
  return {
    doctors: day.doctors.filter((doctor) => doctor.id === own),
    locations: day.locations.filter((location) => location.doctorId === own),
    bookings: day.bookings.filter((booking) => booking.doctorId === own),
  };
}

export type DoctorColumn = {
  doctor: DashboardDoctor;
  bookings: DashboardBooking[];
};

export type DayView = {
  /** The applied location filter, or null for all locations. */
  locationId: string | null;
  columns: DoctorColumn[];
  bookings: DashboardBooking[];
};

export function buildDayView(day: DashboardDay, locationId: string | null): DayView {
  const location = locationId
    ? (day.locations.find((candidate) => candidate.id === locationId) ?? null)
    : null;

  const bookings = day.bookings
    .filter((booking) => !location || booking.locationId === location.id)
    .sort((a, b) => a.startAt.localeCompare(b.startAt));

  const doctors = location
    ? day.doctors.filter((doctor) => doctor.id === location.doctorId)
    : day.doctors;

  return {
    locationId: location?.id ?? null,
    columns: doctors.map((doctor) => ({
      doctor,
      bookings: bookings.filter((booking) => booking.doctorId === doctor.id),
    })),
    bookings,
  };
}

export function dashboardHref(date: string, locationId: string | null): string {
  const params = new URLSearchParams({ date });
  if (locationId) params.set("location", locationId);
  return `/dashboard?${params.toString()}`;
}
