import { NextResponse, type NextRequest } from "next/server";

import { shouldRewriteForTenant, tenantSlugFromHost } from "@/lib/tenant-host";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const slug = tenantSlugFromHost(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  );

  if (slug) {
    const { pathname, search } = request.nextUrl;
    if (!shouldRewriteForTenant(pathname)) return NextResponse.next();

    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? `/s/${slug}` : `/s/${slug}${pathname}`;
    url.search = search;

    const headers = new Headers(request.headers);
    headers.set("x-tenant-slug", slug);
    return NextResponse.rewrite(url, { request: { headers } });
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
