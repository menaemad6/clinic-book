import { Column, Heading, Text } from "@once-ui-system/core";
import { SignupForm } from "./signup-form";

export default function SignupPage() {
  return (
    <Column as="main" fillWidth horizontal="center" padding="24">
      <Column fillWidth maxWidth="s" background="surface" border radius="l" padding="24" gap="24">
        <Heading as="h1">Create your practice account</Heading>
        <Text>Choose the address patients will use to book with your practice.</Text>
        <SignupForm domain={process.env.NEXT_PUBLIC_ROOT_DOMAIN || "clinicbook.app"} />
      </Column>
    </Column>
  );
}
