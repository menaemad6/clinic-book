import { cache } from "react";

import type { StaffRole } from "@/features/dashboard/types";
import { createClient } from "@/lib/supabase/server";

const ROLE_LABELS: Record<StaffRole, string> = {
  owner: "Clinic owner",
  manager: "Manager",
  receptionist: "Reception",
  doctor: "Doctor",
};

export type SessionProfile =
  | {
      kind: "staff";
      userId: string;
      name: string;
      email: string;
      initials: string;
      role: StaffRole;
      roleLabel: string;
      tenantId: string;
      tenantSlug: string | null;
      tenantStatus: string | null;
    }
  | {
      kind: "patient";
      userId: string;
      name: string;
      email: string;
      initials: string;
      role: "patient";
      roleLabel: "Patient";
    };

function displayName(fullName: unknown, email: string) {
  if (typeof fullName === "string" && fullName.trim()) return fullName.trim();
  return email.split("@")[0] || "Account";
}

function initialsOf(name: string, email: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (email[0] ?? "?").toUpperCase();
}

/** The signed-in account, resolved once per request. Null when signed out. */
export const getSessionProfile = cache(async (): Promise<SessionProfile | null> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const email = user.email ?? "";
    const name = displayName(user.user_metadata?.full_name, email);
    const base = {
      userId: user.id,
      name,
      email,
      initials: initialsOf(name, email),
    };

    const { data: staff } = await supabase
      .from("users")
      .select("tenant_id, role")
      .eq("id", user.id)
      .maybeSingle();

    if (!staff) {
      return { ...base, kind: "patient", role: "patient", roleLabel: "Patient" };
    }

    const { data: tenant } = await supabase
      .from("tenants")
      .select("slug, status")
      .eq("id", staff.tenant_id)
      .maybeSingle();

    const role = staff.role as StaffRole;

    return {
      ...base,
      kind: "staff",
      role,
      roleLabel: ROLE_LABELS[role] ?? "Clinic staff",
      tenantId: staff.tenant_id as string,
      tenantSlug: (tenant?.slug as string | null) ?? null,
      tenantStatus: (tenant?.status as string | null) ?? null,
    };
  } catch {
    return null;
  }
});
