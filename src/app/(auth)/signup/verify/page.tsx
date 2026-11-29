import { Column, Heading, Text } from "@once-ui-system/core";

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>;
}) {
  const { expired } = await searchParams;
  return (
    <Column as="main" maxWidth="s" padding="24" gap="16">
      <Heading as="h1">{expired ? "This link could not be verified" : "Check your email"}</Heading>
      <Text>
        {expired
          ? "Open the verification link in the same browser you used to sign up. If it has expired, request a new sign-in link."
          : "Open the verification link in this browser to continue to your practice setup."}
      </Text>
    </Column>
  );
}
