import { z } from "zod";

import type { StaffRole } from "@/features/dashboard/types";

/** Pure rules for the team screen (doctors + staff). Server actions enforce them. */

export const INVITE_ROLES = ["manager", "receptionist"] as const;
export type InviteRole = (typeof INVITE_ROLES)[number];

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  role: z.enum(INVITE_ROLES, { error: "Pick a role" }),
});

export const newDoctorSchema = z.object({
  name: z.string().trim().min(2, "Enter the doctor's name").max(120),
  specialty: z.string().trim().min(2, "Enter a specialty").max(120),
});

export type TeamMember = { id: string; email: string; role: StaffRole };
export type TeamDoctor = { id: string; name: string; specialty: string | null };

/** Owners and managers manage the team; receptionists and doctors cannot. */
export const canManageTeam = (role: StaffRole) => role === "owner" || role === "manager";

/** Why `actor` cannot remove `target`, or null when they can. */
export function staffRemovalBlocker(
  actor: { id: string; role: StaffRole },
  target: { id: string; role: StaffRole },
): string | null {
  if (!canManageTeam(actor.role)) return "Only owners and managers can remove staff.";
  if (actor.id === target.id) return "You cannot remove yourself.";
  if (target.role === "owner") return "The clinic owner cannot be removed.";
  if (target.role === "manager" && actor.role !== "owner") {
    return "Only the owner can remove a manager.";
  }
  return null;
}

/** Why a doctor cannot be removed, or null when they can. */
export function doctorRemovalBlocker(input: {
  doctorCount: number;
  futureBookings: number;
}): string | null {
  if (input.doctorCount <= 1) return "A clinic needs at least one doctor.";
  if (input.futureBookings > 0) {
    return `This doctor has ${input.futureBookings} upcoming booking${
      input.futureBookings === 1 ? "" : "s"
    }. Cancel them first.`;
  }
  return null;
}
