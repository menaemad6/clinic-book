import type { BookingStatus } from "@/features/booking/core/types";

export type StaffRole = "owner" | "manager" | "receptionist" | "doctor";

export type Viewer = {
  userId: string;
  tenantId: string;
  role: StaffRole;
  /** Set when the user is a doctor; a doctor sees only their own bookings. */
  doctorId: string | null;
};

export type DashboardDoctor = {
  id: string;
  name: string;
  specialty: string | null;
};

export type DashboardLocation = {
  id: string;
  name: string;
  doctorId: string;
};

export type DashboardBooking = {
  id: string;
  doctorId: string;
  locationId: string;
  locationName: string;
  serviceName: string;
  patientName: string;
  phone: string;
  age: number;
  startAt: string;
  endAt: string;
  status: BookingStatus;
};

export type DashboardDay = {
  doctors: DashboardDoctor[];
  locations: DashboardLocation[];
  bookings: DashboardBooking[];
};
