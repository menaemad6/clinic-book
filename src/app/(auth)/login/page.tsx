import { Button, Column, Heading, Input, Text } from "@once-ui-system/core";
import { requestPatientLink } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; expired?: string; sent?: string }>;
}) {
  const query = await searchParams;
  return (
    <Column as="main" fillWidth horizontal="center" padding="24">
      <Column fillWidth maxWidth="s" padding="24" gap="20" background="surface" border radius="l">
        <Heading as="h1">Find your bookings</Heading>
        <Text>
          Enter the email address you used for your bookings. We’ll send you a link to sign in.
        </Text>
        {query.sent && (
          <Text role="status">Check your email and open the link in this browser.</Text>
        )}
        {query.expired && (
          <Text role="alert">
            This link could not be verified. Request a new link and open it in this browser.
          </Text>
        )}
        {query.error && (
          <Text role="alert">
            We could not send your link. Check the email address and try again shortly.
          </Text>
        )}
        <form action={requestPatientLink}>
          <Column gap="12">
            <Input
              id="email"
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              required
            />
            <Button type="submit" variant="primary">
              Email me a sign-in link
            </Button>
          </Column>
        </form>
      </Column>
    </Column>
  );
}
