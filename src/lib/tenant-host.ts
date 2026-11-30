import { APP_DOMAIN } from "@/lib/brand";

export const RESERVED_SUBDOMAINS = new Set([
  "www",
  "app",
  "admin",
  "api",
  "dashboard",
  "login",
  "signup",
  "mail",
  "support",
  "blog",
]);

const APP_PREFIXES = [
  "/_next",
  "/api",
  "/dashboard",
  "/onboarding",
  "/login",
  "/signup",
  "/booking",
  "/s/",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
];

function cleanHost(value: string | null): string {
  return (value ?? "").split(",")[0]?.trim().toLowerCase().split(":")[0] ?? "";
}

function cleanRoot(value: string): string {
  return value
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .split(":")[0];
}

export function tenantSlugFromHost(
  hostHeader: string | null,
  rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? APP_DOMAIN,
): string | null {
  const host = cleanHost(hostHeader);
  const root = cleanRoot(rootDomain);
  if (!host || !root) return null;
  if (host === root || host === `www.${root}`) return null;

  let slug: string;
  if (host.endsWith(".localhost")) {
    slug = host.slice(0, -".localhost".length);
  } else if (host.endsWith(`.${root}`)) {
    slug = host.slice(0, -(root.length + 1));
  } else {
    return null;
  }

  if (!slug || slug.includes(".")) return null;
  if (RESERVED_SUBDOMAINS.has(slug)) return null;
  if (!/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(slug)) return null;
  return slug;
}

export function shouldRewriteForTenant(pathname: string): boolean {
  if (APP_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix))) {
    return false;
  }
  return !/\.[a-zA-Z0-9]+$/.test(pathname);
}
