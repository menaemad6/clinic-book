import { Button, Column, Heading, Input, Tag, Text, ThemeSwitcher } from "@once-ui-system/core";

export default function Home() {
  return (
    <Column as="main" fill horizontal="center" vertical="center" padding="24" gap="24">
      <Column maxWidth="m" fillWidth gap="24" background="surface" border radius="l" padding="40">
        <Tag label="Once UI is live" variant="gradient" />
        <Heading as="h1" variant="display-strong-s">
          ClinicBook
        </Heading>
        <Text variant="body-default-m" onBackground="neutral-weak">
          Next.js 15.5 + Once UI foundation. English-only Phase 1.
        </Text>
        <Input id="email" label="Email" placeholder="you@clinic.com" />
        <Column gap="12">
          <Button variant="primary">Book an appointment</Button>
          <ThemeSwitcher />
        </Column>
      </Column>
    </Column>
  );
}
