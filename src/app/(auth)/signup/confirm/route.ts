import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    try {
      const client = await createClient();
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL("/onboarding", request.url));
    } catch {
      // An unavailable auth service should return the visitor to the sign-in flow.
    }
  }
  return NextResponse.redirect(new URL("/signup/verify?expired=1", request.url));
}
