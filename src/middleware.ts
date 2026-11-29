import { NextResponse, type NextRequest } from "next/server";

import { shouldRewriteForTenant, tenantSlugFromHost } from "@/lib/tenant-host";

export function middleware(request: NextRequest) {
  const slug = tenantSlugFromHost(
    request.headers.get("x-forwarded-host") ?? request.headers.get("host"),
  );
  if (!slug) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (!shouldRewriteForTenant(pathname)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/s/${slug}` : `/s/${slug}${pathname}`;
  url.search = search;

  const headers = new Headers(request.headers);
  headers.set("x-tenant-slug", slug);
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
