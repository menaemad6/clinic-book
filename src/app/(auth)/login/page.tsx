import { Button, Column, Feedback, Input } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { signedInPath } from "@/features/auth/post-login";
import { getSessionProfile } from "@/features/auth/session";
import { APP_NAME } from "@/lib/brand";

import { requestSignInLink } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; expired?: string; sent?: string }>;
}) {
  const query = await searchParams;
  const profile = await getSessionProfile();
  if (profile) redirect(signedInPath(profile));

  return (
    <AuthShell
      title="Sign in"
      description="Enter the email you use for your clinic or bookings. We’ll send you a link."
      footer={
        <>
          New to {APP_NAME}? <a href="/signup">Create your page</a>
        </>
      }
      note="The same link works for clinic staff and patients."
    >
      {query.sent ? (
        <Feedback
          tone="success"
          title="Link sent"
          description="Open the link in this browser. We’ll take you to the right place."
        />
      ) : null}
      {query.expired ? (
        <Feedback
          tone="warning"
          title="Link expired"
          description="Request a new link and open it in this browser."
        />
      ) : null}
      {query.error ? (
        <Feedback
          tone="danger"
          title="Could not send the link"
          description="Check the email address and try again shortly."
        />
      ) : null}
      <form action={requestSignInLink}>
        <Column gap="16">
          <Input
            id="email"
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            focusRing
            required
          />
          <Button type="submit" variant="primary" size="l" fillWidth>
            Email me a sign-in link
          </Button>
        </Column>
      </form>
    </AuthShell>
  );
}
