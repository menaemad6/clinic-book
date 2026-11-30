import { Feedback } from "@once-ui-system/core";

import { AuthShell } from "@/components/auth-shell";

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const { expired } = await searchParams;

  return (
    <AuthShell
      title={expired ? "This link could not be verified" : "Check your email"}
      description={
        expired
          ? "Open the verification link in the same browser you used to sign up."
          : "Open the verification link in this browser to continue to your practice setup."
      }
      footer={
        <>
          Need a new link? <a href="/login">Request one</a>
        </>
      }
    >
      {expired ? (
        <Feedback
          tone="warning"
          title="Link expired or opened elsewhere"
          description="If it has expired, request a new sign-in link and open it in the same browser."
        />
      ) : null}
    </AuthShell>
  );
}
