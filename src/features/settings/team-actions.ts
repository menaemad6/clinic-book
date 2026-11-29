"use server";

import { revalidatePath } from "next/cache";

import { getViewer } from "@/features/dashboard/queries";
import type { StaffRole, Viewer } from "@/features/dashboard/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

import { fieldErrors } from "./schemas";
import {
  canManageTeam,
  doctorRemovalBlocker,
  inviteSchema,
  newDoctorSchema,
  staffRemovalBlocker,
} from "./team";
import type { ActionState } from "./types";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Ctx = { viewer: Viewer; supabase: Supabase };

const PATH = "/dashboard/settings/team";
const fail = (message: string, errors?: Record<string, string>): ActionState => ({
  status: "error",
  message,
  errors,
});
const saved = (message = "Saved"): ActionState => {
  revalidatePath(PATH);
  return { status: "saved", message };
};

/** Signed-in owner/manager. `tenant_id` always comes from the session. */
async function authorize(): Promise<Ctx | ActionState> {
  const result = await getViewer();
  if (result.kind !== "ok") return fail("Your session has ended. Sign in again.");
  if (result.demo) return fail("Demo mode: saving is off until Supabase keys are set.");
  if (!canManageTeam(result.viewer.role)) {
    return fail("Only owners and managers can manage the team.");
  }
  return { viewer: result.viewer, supabase: await createClient() };
}

const isCtx = (value: Ctx | ActionState): value is Ctx => "supabase" in value;

export async function addDoctor(_: ActionState, form: FormData) {
  const parsed = newDoctorSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Check the highlighted fields.", fieldErrors(parsed.error));
  const ctx = await authorize();
  if (!isCtx(ctx)) return ctx;

  const { error } = await ctx.supabase
    .from("doctors")
    .insert({ ...parsed.data, tenant_id: ctx.viewer.tenantId });
  if (error) return fail("Could not add the doctor. Try again.");
  return saved("Doctor added. Set their locations and hours in Settings.");
}

export async function removeDoctor(doctorId: string) {
  const ctx = await authorize();
  if (!isCtx(ctx)) return ctx;
  const { supabase, viewer } = ctx;

  const [doctors, bookings] = await Promise.all([
    supabase
      .from("doctors")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", viewer.tenantId),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", viewer.tenantId)
      .eq("doctor_id", doctorId)
      .neq("status", "cancelled")
      .gte("start_at", new Date().toISOString()),
  ]);
  if (doctors.error || bookings.error) return fail("Could not check this doctor. Try again.");

  const blocker = doctorRemovalBlocker({
    doctorCount: doctors.count ?? 0,
    futureBookings: bookings.count ?? 0,
  });
  if (blocker) return fail(blocker);

  const { error } = await supabase
    .from("doctors")
    .delete()
    .eq("id", doctorId)
    .eq("tenant_id", viewer.tenantId);
  if (error) return fail("Could not remove the doctor. Try again.");
  return saved("Doctor removed.");
}

export async function inviteStaff(_: ActionState, form: FormData) {
  const parsed = inviteSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail("Check the highlighted fields.", fieldErrors(parsed.error));
  const ctx = await authorize();
  if (!isCtx(ctx)) return ctx;
  const { email, role } = parsed.data;

  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch {
    return fail("Invites are off: SUPABASE_SERVICE_ROLE_KEY is not set.");
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const invited = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: appUrl ? `${appUrl}/dashboard` : undefined,
  });
  if (invited.error || !invited.data.user) {
    return fail(
      invited.error?.status === 422
        ? "This email already has an account."
        : "Could not send the invite. Try again.",
    );
  }

  // Insert with the staff member's own session so RLS checks the tenant and role.
  const { error } = await ctx.supabase
    .from("users")
    .insert({ id: invited.data.user.id, tenant_id: ctx.viewer.tenantId, email, role });
  if (error) {
    await admin.auth.admin.deleteUser(invited.data.user.id);
    return fail("Could not add this person to your clinic. Try again.");
  }
  return saved(`Invite sent to ${email}.`);
}

export async function removeStaff(userId: string) {
  const ctx = await authorize();
  if (!isCtx(ctx)) return ctx;
  const { supabase, viewer } = ctx;

  const { data: target, error: readError } = await supabase
    .from("users")
    .select("id, role")
    .eq("id", userId)
    .eq("tenant_id", viewer.tenantId)
    .maybeSingle();
  if (readError || !target) return fail("This person is not in your clinic.");

  const blocker = staffRemovalBlocker(
    { id: viewer.userId, role: viewer.role },
    { id: target.id as string, role: target.role as StaffRole },
  );
  if (blocker) return fail(blocker);

  // Removes clinic access only; the sign-in account itself is kept.
  const { error } = await supabase
    .from("users")
    .delete()
    .eq("id", userId)
    .eq("tenant_id", viewer.tenantId);
  if (error) return fail("Could not remove this person. Try again.");
  return saved("Removed from your clinic.");
}
