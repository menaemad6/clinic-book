import { Column, Feedback, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { getViewer } from "@/features/dashboard/queries";
import { TeamPanel } from "@/features/settings/components/TeamPanel";
import { canManageTeam } from "@/features/settings/team";
import { getTeam } from "@/features/settings/team-queries";

export const metadata = { title: "Team · Klinic" };

export default async function TeamPage() {
  const result = await getViewer();
  if (result.kind !== "ok") redirect("/login");

  const allowed = canManageTeam(result.viewer.role);
  const team = allowed ? await getTeam(result.viewer, result.demo) : null;

  return (
    <Column gap="24">
      {result.demo ? (
        <Feedback
          tone="warning"
          title="Demo data"
          description="Supabase keys are not set in .env.local, so saving is off."
        />
      ) : null}
      <PageHeader
        eyebrow="Settings"
        title="Team"
        description="Doctors and staff who work in this clinic."
      />
      {team ? (
        <TeamPanel doctors={team.doctors} staff={team.staff} viewerId={result.viewer.userId} />
      ) : (
        <Text textVariant="body-default-m" onBackground="neutral-weak">
          Only owners and managers can manage the team.
        </Text>
      )}
    </Column>
  );
}
