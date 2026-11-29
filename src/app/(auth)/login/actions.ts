"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/server/api/rate-limit";

export async function requestPatientLink(form: FormData) {
  const email = z.email().max(254).safeParse(form.get("email"));
  if (!email.success) redirect("/login?error=1");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`patient-login:${ip}`, 5)) redirect("/login?error=1");

  const sent = await (async () => {
    try {
      const base = process.env.NEXT_PUBLIC_APP_URL;
      if (!base) return false;
      const client = await createClient();
      const { error } = await client.auth.signInWithOtp({
        email: email.data,
        options: { emailRedirectTo: new URL("/login/confirm", base).href },
      });
      return !error;
    } catch {
      return false;
    }
  })();
  redirect(sent ? "/login?sent=1" : "/login?error=1");
}
