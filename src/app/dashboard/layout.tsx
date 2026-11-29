import { Column, Heading, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { getViewer } from "@/features/dashboard/queries";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const result = await getViewer();

  if (result.kind === "signed-out") redirect("/login");

  return (
    <Column as="main" fillWidth background="page" paddingY="32" style={{ minHeight: "100dvh" }}>
      <Column className="cb-container" gap="24">
        {result.kind === "no-tenant" ? (
          <Column className="cb-card" padding="24" gap="8">
            <Heading as="h1" variant="heading-strong-l">
              No clinic yet
            </Heading>
            <Text onBackground="neutral-weak">
              Your account is not linked to a clinic. Finish onboarding or ask your clinic manager
              to add you.
            </Text>
          </Column>
        ) : (
          children
        )}
      </Column>
    </Column>
  );
}
