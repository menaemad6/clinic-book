import type { StaffRole, Viewer } from "@/features/dashboard/types";
import { createClient } from "@/lib/supabase/server";

import type { TeamDoctor, TeamMember } from "./team";

export type Team = { doctors: TeamDoctor[]; staff: TeamMember[] };

const demoTeam: Team = {
  doctors: [
    { id: "doc-1", name: "Dr. Demo One", specialty: "Dermatology" },
    { id: "doc-2", name: "Dr. Demo Two", specialty: "Pediatrics" },
  ],
  staff: [
    { id: "demo-user", email: "owner@example.com", role: "owner" },
    { id: "demo-staff", email: "reception@example.com", role: "receptionist" },
  ],
};

/** Doctors and staff in the viewer's clinic. */
export async function getTeam(viewer: Viewer, demo: boolean): Promise<Team> {
  if (demo) return demoTeam;

  const supabase = await createClient();
  const [doctors, staff] = await Promise.all([
    supabase
      .from("doctors")
      .select("id, name, specialty")
      .eq("tenant_id", viewer.tenantId)
      .order("name"),
    supabase
      .from("users")
      .select("id, email, role")
      .eq("tenant_id", viewer.tenantId)
      .order("created_at"),
  ]);
  if (doctors.error) throw doctors.error;
  if (staff.error) throw staff.error;

  return {
    doctors: (doctors.data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      specialty: row.specialty as string | null,
    })),
    staff: (staff.data ?? []).map((row) => ({
      id: row.id as string,
      email: row.email as string,
      role: row.role as StaffRole,
    })),
  };
}
