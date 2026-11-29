import type { DoctorSettings } from "./types";

/** Typed demo data used only while Supabase keys are missing from `.env.local`. */
export function demoSettings(doctorId: string | null): DoctorSettings {
  const doctors = [
    { id: "doc-1", name: "Dr. Demo One" },
    { id: "doc-2", name: "Dr. Demo Two" },
  ];
  const picked = doctors.find((doctor) => doctor.id === doctorId) ?? doctors[0]!;

  return {
    doctors,
    doctor: {
      ...picked,
      specialty: "Dermatology",
      bio: "Demo bio.",
      photoUrl: null,
      phone: "01000000000",
    },
    service: { id: "svc-1", name: "Consultation", durationMin: 30 },
    locations: [
      {
        id: "loc-1",
        name: "Downtown",
        address: "1 Demo Street, Cairo",
        mapUrl: null,
        phone: null,
        isDefault: true,
      },
      {
        id: "loc-2",
        name: "Nasr City",
        address: "2 Demo Street, Cairo",
        mapUrl: null,
        phone: null,
        isDefault: false,
      },
    ],
    hours: [0, 1, 2, 3, 4].map((weekday) => ({ weekday, startTime: "10:00", endTime: "17:00" })),
  };
}
