import type { IconName } from "@once-ui-system/core";

import type { SessionProfile } from "./session";

export type AccountLink = { label: string; href: string; icon: IconName };

export function accountLinksFor(profile: SessionProfile): AccountLink[] {
  if (profile.kind === "patient") {
    return [{ label: "My bookings", href: "/bookings", icon: "calendar" }];
  }

  const links: AccountLink[] = [];
  if (profile.tenantStatus === "pending") {
    links.push({ label: "Finish setup", href: "/onboarding", icon: "sparkle" });
  }
  links.push({ label: "Dashboard", href: "/dashboard", icon: "home" });
  if (profile.role === "owner" || profile.role === "manager") {
    links.push({ label: "Settings", href: "/dashboard/settings", icon: "settings" });
  }
  if (profile.tenantSlug) {
    links.push({ label: "View my page", href: `/s/${profile.tenantSlug}`, icon: "externalLink" });
  }
  return links;
}
