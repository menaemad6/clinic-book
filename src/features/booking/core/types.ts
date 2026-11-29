export type BookingStatus = "confirmed" | "cancelled" | "blocked";

export type Urgency = "routine" | "soon" | "emergency";

export type Slot = {
  startAt: string;
  endAt: string;
  locationId: string;
};

export type BookingDTO = {
  id: string;
  startAt: string;
  endAt: string;
  status: BookingStatus;
  locationId: string;
};

export type AiSuggestion = {
  doctorId: string | null;
  urgency: Urgency;
  reason: string;
};

export type PatientInput = {
  name: string;
  phone: string;
  age: number;
  email?: string;
};

export type BookingRequest = {
  doctorId: string;
  serviceId: string;
  locationId: string;
  startAt: string;
  patient: PatientInput;
};
