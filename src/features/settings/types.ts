import type { DayHours } from "./schemas";

export type SettingsDoctor = {
  id: string;
  name: string;
  specialty: string | null;
  bio: string | null;
  photoUrl: string | null;
  phone: string | null;
};

export type SettingsService = { id: string; name: string; durationMin: number };

export type SettingsLocation = {
  id: string;
  name: string;
  address: string;
  mapUrl: string | null;
  phone: string | null;
  isDefault: boolean;
};

export type DoctorSettings = {
  doctors: { id: string; name: string }[];
  doctor: SettingsDoctor;
  service: SettingsService | null;
  locations: SettingsLocation[];
  hours: DayHours[];
};

export type ActionState = {
  status: "idle" | "saved" | "error";
  message?: string;
  errors?: Record<string, string>;
};
