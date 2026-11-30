import { Column, Row, Text } from "@once-ui-system/core";

import { AuthShell } from "@/components/auth-shell";

export default function OnboardingLoading() {
  return (
    <AuthShell
      title="Set up your practice"
      description="Loading your setup…"
      size="wide"
      variant="plain"
    >
      <Column gap="24" aria-busy="true">
        <Column gap="12">
          <Row horizontal="between" vertical="center" gap="16">
            <Text className="cb-eyebrow">Setup</Text>
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              Loading…
            </Text>
          </Row>
          <div className="cb-stepper-progress">
            <span style={{ width: "40%" }} />
          </div>
        </Column>

        <Column className="cb-card" padding="32" gap="20">
          <div className="cb-skeleton-line" style={{ width: "18%" }} />
          <div className="cb-skeleton-line" style={{ width: "42%", height: "1.75rem" }} />
          <div className="cb-skeleton-line" style={{ width: "72%" }} />
          <div className="cb-skeleton-block" />
          <div className="cb-skeleton-block" />
          <div className="cb-skeleton-line" style={{ width: "28%", marginLeft: "auto" }} />
        </Column>
      </Column>
    </AuthShell>
  );
}
