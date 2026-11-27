import { Button, Column, Heading, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { getViewer } from "@/features/dashboard/queries";
import { TeamPanel } from "@/features/settings/components/TeamPanel";
import { canManageTeam } from "@/features/settings/team";
import { getTeam } from "@/features/settings/team-queries";

export const metadata = { title: "Team · ClinicBook" };

export default async function TeamPage() {
  const result = await getViewer();
  if (result.kind !== "ok") redirect("/login");

  const allowed = canManageTeam(result.viewer.role);
  const team = allowed ? await getTeam(result.viewer, result.demo) : null;

  return (
    <Column gap="24">
      {result.demo ? (
        <Text variant="body-default-s" className="cb-status cb-status-warning">
          Demo data: Supabase keys are not set in .env.local, so saving is off.
        </Text>
      ) : null}
      <Column gap="4">
        <span className="cb-eyebrow">Settings</span>
        <Heading as="h1" variant="display-strong-xs">
          Team
        </Heading>
      </Column>
      <Button
        variant="tertiary"
        size="s"
        prefixIcon="chevronLeft"
        href="/dashboard/settings"
        style={{ alignSelf: "flex-start" }}
      >
        Practice settings
      </Button>
      {team ? (
        <TeamPanel doctors={team.doctors} staff={team.staff} viewerId={result.viewer.userId} />
      ) : (
        <Text onBackground="neutral-weak">Only owners and managers can manage the team.</Text>
      )}
    </Column>
  );
}
