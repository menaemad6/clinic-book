import type { SessionProfile } from "@/features/auth/session";

export type HeroActions = {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export function heroActionsFor(profile: SessionProfile | null): HeroActions {
  if (profile?.kind === "staff") {
    const pageReady = profile.tenantStatus === "active" && profile.tenantSlug;

    return {
      primaryLabel: "Dashboard",
      primaryHref: "/dashboard",
      secondaryLabel: pageReady ? "View your page" : "Finish setup",
      secondaryHref: pageReady ? `/s/${profile.tenantSlug}` : "/onboarding",
    };
  }

  if (profile?.kind === "patient") {
    return {
      primaryLabel: "My bookings",
      primaryHref: "/bookings",
      secondaryLabel: "See a live clinic page",
      secondaryHref: "/s/dr-ahmed",
    };
  }

  return {
    primaryLabel: "Create your clinic page",
    primaryHref: "/signup",
    secondaryLabel: "See a live clinic page",
    secondaryHref: "/s/dr-ahmed",
  };
}
