import { NextRequest, NextResponse } from "next/server";

import { postLoginPath } from "@/features/auth/post-login";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    try {
      const client = await createClient();
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) {
        const {
          data: { user },
        } = await client.auth.getUser();

        if (!user) return NextResponse.redirect(new URL("/bookings", request.url));

        const { data: staff } = await client
          .from("users")
          .select("tenant_id")
          .eq("id", user.id)
          .maybeSingle();

        let tenantStatus: string | null = null;
        if (staff?.tenant_id) {
          const { data: tenant } = await client
            .from("tenants")
            .select("status")
            .eq("id", staff.tenant_id)
            .maybeSingle();
          tenantStatus = (tenant?.status as string | null) ?? null;
        }

        return NextResponse.redirect(
          new URL(postLoginPath(Boolean(staff), tenantStatus), request.url),
        );
      }
    } catch {
      // An unavailable auth service should return the visitor to the sign-in flow.
    }
  }
  return NextResponse.redirect(new URL("/login?expired=1", request.url));
}
