import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { signedInPath } from "@/features/auth/post-login";
import { getSessionProfile } from "@/features/auth/session";
import { APP_DOMAIN } from "@/lib/brand";

import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  const profile = await getSessionProfile();
  if (profile) redirect(signedInPath(profile));

  return (
    <AuthShell
      title="Create your practice account"
      description="Choose the address patients will use to book with your practice."
      size="form"
      footer={
        <>
          Already have an account? <a href="/login">Sign in</a>
        </>
      }
      note="Your booking page is public. Your dashboard stays private."
    >
      <SignupForm domain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || APP_DOMAIN} />
    </AuthShell>
  );
}
