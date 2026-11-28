"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/server/api/rate-limit";
import { signupSchema, slugSchema } from "@/features/auth/signup-schema";

type SignupResult = { field?: string; error: string };

export async function checkSlug(value: string): Promise<string> {
  const slug = slugSchema.safeParse(value);
  if (!slug.success) return slug.error.issues[0].message;

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`signup-slug:${ip}`)) return "Too many checks. Try again in a minute.";

  try {
    const { data, error } = await createAdminClient()
      .from("tenants")
      .select("id")
      .eq("slug", slug.data)
      .maybeSingle();
    if (!error) return data ? "This subdomain is already taken." : "";
  } catch {
    // The signup form remains available when Supabase is unconfigured.
  }
  return "Could not check availability. Please try again.";
}

export async function registerDoctor(
  _: SignupResult | null,
  form: FormData,
): Promise<SignupResult> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { field: String(issue.path[0]), error: issue.message };
  }
  const input = parsed.data;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`signup:${ip}`, 5)) return { error: "Too many attempts. Try again in a minute." };

  try {
    const admin = createAdminClient();
    const client = await createClient();
    const tenantId = randomUUID();
    const { error: tenantError } = await admin.from("tenants").insert({
      id: tenantId,
      name: input.practice,
      slug: input.slug,
      type: input.type,
      status: "pending",
    });
    if (tenantError?.code === "23505")
      return { field: "slug", error: "This subdomain is already taken." };
    if (tenantError) return { error: "Could not create your practice. Please try again." };

    let userId: string | undefined;
    let complete = false;
    try {
      const { data, error } = await admin.auth.admin.createUser({
        email: input.email,
        password: input.password,
        user_metadata: { full_name: input.fullName },
      });
      if (error?.code === "email_exists" || error?.code === "user_already_exists") {
        return { field: "email", error: "An account already uses this email." };
      }
      if (error || !data.user) return { error: "Could not create your account. Please try again." };
      userId = data.user.id;

      const { error: ownerError } = await admin.from("users").insert({
        id: userId,
        tenant_id: tenantId,
        email: input.email,
        role: "owner",
      });
      const { error: pageError } = ownerError
        ? { error: ownerError }
        : await admin.from("tenant_pages").insert({ tenant_id: tenantId });
      if (pageError) return { error: "Could not set up your practice. Please try again." };

      const { error: emailError } = await client.auth.signInWithOtp({
        email: input.email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: process.env.NEXT_PUBLIC_APP_URL
            ? new URL("/signup/confirm", process.env.NEXT_PUBLIC_APP_URL).href
            : undefined,
        },
      });
      if (emailError) return { error: "Could not send the verification email. Please try again." };

      complete = true;
    } finally {
      // Removing the tenant also removes dependent owner and page records.
      if (!complete && userId) await admin.auth.admin.deleteUser(userId);
      if (!complete) await admin.from("tenants").delete().eq("id", tenantId);
    }
  } catch {
    return { error: "Signup is temporarily unavailable. Please try again." };
  }

  redirect("/signup/verify");
}
