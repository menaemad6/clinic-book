export type PostLoginPath = "/dashboard" | "/onboarding" | "/bookings";

export type SignedInAccount = { kind: "patient" } | { kind: "staff"; tenantStatus: string | null };

/** Where a verified email link should land: staff → app, patient → bookings. */
export function postLoginPath(isStaff: boolean, tenantStatus?: string | null): PostLoginPath {
  if (!isStaff) return "/bookings";
  return tenantStatus === "pending" ? "/onboarding" : "/dashboard";
}

/** Where an already signed-in account should land when it reaches an auth page. */
export function signedInPath(account: SignedInAccount): PostLoginPath {
  if (account.kind === "patient") return "/bookings";
  return postLoginPath(true, account.tenantStatus);
}
