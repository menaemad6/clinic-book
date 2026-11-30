import { Button, Column, Feedback, Row, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { getViewer } from "@/features/dashboard/queries";
import { HoursForm } from "@/features/settings/components/HoursForm";
import { LocationsForm } from "@/features/settings/components/LocationsForm";
import { ProfileForm, ServiceForm } from "@/features/settings/components/ProfileForms";
import { canEditSettings, getDoctorSettings } from "@/features/settings/queries";

export const metadata = { title: "Settings · Klinic" };

type Props = { searchParams: Promise<{ doctor?: string }> };

export default async function SettingsPage({ searchParams }: Props) {
  const result = await getViewer();
  if (result.kind !== "ok") redirect("/login");

  const header = (
    <PageHeader
      eyebrow="Settings"
      title="Practice settings"
      description="Profile, service, locations and hours for the selected doctor."
    />
  );

  if (!canEditSettings(result.viewer)) {
    return (
      <Column gap="24">
        {header}
        <Text textVariant="body-default-m" onBackground="neutral-weak">
          Only owners and managers can change settings.
        </Text>
      </Column>
    );
  }

  const { doctor: requested } = await searchParams;
  const settings = await getDoctorSettings(result.viewer, requested, result.demo);

  if (!settings) {
    return (
      <Column gap="24">
        {header}
        <Text textVariant="body-default-m" onBackground="neutral-weak">
          No doctors yet. Finish onboarding first.
        </Text>
      </Column>
    );
  }

  const { doctor, doctors, service, locations, hours } = settings;

  return (
    // Keyed by doctor so switching doctors resets every form.
    <Column gap="24" key={doctor.id}>
      {result.demo ? (
        <Feedback
          tone="warning"
          title="Demo data"
          description="Supabase keys are not set in .env.local, so saving is off."
        />
      ) : null}
      {header}
      {doctors.length > 1 ? (
        <Row as="nav" aria-label="Doctor" gap="8" wrap>
          {doctors.map((item) => (
            <Button
              key={item.id}
              size="s"
              variant={item.id === doctor.id ? "secondary" : "tertiary"}
              href={`/dashboard/settings?doctor=${item.id}`}
              aria-current={item.id === doctor.id ? "page" : undefined}
            >
              {item.name}
            </Button>
          ))}
        </Row>
      ) : null}

      <ProfileForm doctor={doctor} />
      <ServiceForm doctorId={doctor.id} service={service} />
      <LocationsForm doctorId={doctor.id} locations={locations} />
      <HoursForm doctorId={doctor.id} hours={hours} />
    </Column>
  );
}
