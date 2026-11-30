import {
  Button,
  Checkbox,
  Column,
  Feedback,
  Grid,
  Heading,
  Input,
  Row,
  Tag,
  Text,
  Textarea,
} from "@once-ui-system/core";

import { AccountMenu } from "@/components/account-menu";
import { AuthShell } from "@/components/auth-shell";
import { OnboardingStepper } from "@/components/onboarding-stepper";
import { SubmitButton } from "@/components/submit-button";
import { SurfaceCard } from "@/components/surface-card";
import { getSessionProfile } from "@/features/auth/session";
import { getOnboardingData } from "@/features/tenant/onboarding-data";
import { missingPublishRequirements } from "@/features/tenant/publish-readiness";
import { APP_DOMAIN } from "@/lib/brand";

import { saveOnboarding } from "./actions";

const steps = ["profile", "locations", "service", "hours", "publish"] as const;
const stepLabels: Record<(typeof steps)[number], string> = {
  profile: "Profile",
  locations: "Locations",
  service: "Service",
  hours: "Hours",
  publish: "Publish",
};
const stepMeta: Record<
  (typeof steps)[number],
  { title: string; description: string }
> = {
  profile: {
    title: "Your profile",
    description: "Add the name, specialty and photo patients will see on your page.",
  },
  locations: {
    title: "Locations",
    description: "Add the branches patients can book. At least one location is required.",
  },
  service: {
    title: "Visit type",
    description: "Set the default appointment length. A 5-minute buffer is added automatically.",
  },
  hours: {
    title: "Working hours",
    description: "Set your weekly schedule in Cairo time. Uncheck a day if you are closed.",
  },
  publish: {
    title: "Publish your page",
    description: "Review your setup, then make your page live.",
  },
};
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; error?: string }>;
}) {
  const query = await searchParams;
  const data = await getOnboardingData().catch(() => undefined);
  const profile = await getSessionProfile();

  if (!data || data.tenant.status === "suspended") {
    return (
      <AuthShell
        title="Set up your practice"
        description={
          data === undefined
            ? "Practice setup is currently unavailable. Try again in a moment."
            : "Sign in with your practice owner account to continue."
        }
        topRight={profile ? <AccountMenu profile={profile} /> : null}
      >
        <Column gap="16">
          <Feedback
            tone="warning"
            title="Setup is unavailable"
            description={
              data === undefined
                ? "Practice setup is currently unavailable. Try again in a moment."
                : "Sign in with your practice owner account to continue."
            }
          />
          <Button href="/login" variant="secondary" size="l" fillWidth>
            Go to sign in
          </Button>
        </Column>
      </AuthShell>
    );
  }

  const { doctor, locations, service, hours, tenant } = data;
  const firstIncomplete = !doctor
    ? "profile"
    : !locations.length
      ? "locations"
      : !service
        ? "service"
        : !hours.length
          ? "hours"
          : "publish";
  const step = steps.find((item) => item === query.step) ?? firstIncomplete;
  const stepIndex = steps.findIndex((item) => item === step);
  const previousStep = stepIndex > 0 ? steps[stepIndex - 1] : null;
  const meta = stepMeta[step];
  const missing = missingPublishRequirements(
    doctor,
    locations.length,
    Number(!!service),
    hours.length,
  );
  const hostname = `${tenant.slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || APP_DOMAIN}`;

  const completed = {
    profile: Boolean(doctor?.name.trim() && doctor?.specialty?.trim()),
    locations: locations.length > 0,
    service: Boolean(service),
    hours: hours.length > 0,
    publish: tenant.status === "active",
  };

  const reviewRows = [
    {
      label: "Doctor",
      value: doctor
        ? [doctor.name, doctor.specialty].filter(Boolean).join(" · ")
        : "Not set",
      complete: completed.profile,
      step: "profile",
    },
    {
      label: "Locations",
      value: `${locations.length} ${locations.length === 1 ? "location" : "locations"} added`,
      complete: completed.locations,
      step: "locations",
    },
    {
      label: "Visit type",
      value: service ? `${service.name} · ${service.duration_min} min` : "Not set",
      complete: completed.service,
      step: "service",
    },
    {
      label: "Working hours",
      value: `${hours.length} ${hours.length === 1 ? "day" : "days"} open`,
      complete: completed.hours,
      step: "hours",
    },
  ];

  return (
    <AuthShell
      title="Set up your practice"
      description="A few short steps and your booking page is ready to share."
      size="wide"
      variant="plain"
      topRight={profile ? <AccountMenu profile={profile} /> : null}
    >
      <Column gap="24">
        <OnboardingStepper
          steps={steps.map((item) => ({ id: item, label: stepLabels[item] }))}
          active={step}
          completed={completed}
        />

        {query.error ? (
          <Feedback
            tone="danger"
            title="Setup could not be saved"
            description="Check the fields and try again."
          />
        ) : null}

        <SurfaceCard padding="32" gap="24">
          <Column gap="8">
            <Text className="cb-eyebrow">
              Step {stepIndex + 1} of {steps.length}
            </Text>
            <Heading as="h2" textVariant="heading-strong-l">
              {meta.title}
            </Heading>
            <Text textVariant="body-default-m" onBackground="neutral-weak">
              {meta.description}
            </Text>
            {step !== "publish" && step !== "hours" ? (
              <Text textVariant="body-default-s" onBackground="neutral-weak">
                Fields marked * are required. Optional fields are marked (optional).
              </Text>
            ) : null}
          </Column>

          {step === "profile" ? (
            <form action={saveOnboarding}>
              <Column gap="20">
                <input type="hidden" name="step" value={step} />
                <Grid columns={2} s={{ columns: 1 }} gap="16">
                  {(
                    [
                      {
                        name: "name",
                        label: "Doctor name *",
                        defaultValue: doctor?.name ?? data.user.user_metadata.full_name,
                        required: true,
                        minLength: 2,
                        maxLength: 80,
                      },
                      {
                        name: "specialty",
                        label: "Specialty *",
                        defaultValue: doctor?.specialty ?? "",
                        required: true,
                        minLength: 2,
                        maxLength: 80,
                      },
                      {
                        name: "photo",
                        label: "Photo URL (optional)",
                        type: "url",
                        defaultValue: doctor?.photo_url ?? "",
                      },
                    ] as const
                  ).map((field) => (
                    <Input key={field.name} id={field.name} focusRing {...field} />
                  ))}
                </Grid>
                <Textarea
                  id="bio"
                  name="bio"
                  label="Short bio (optional)"
                  lines={4}
                  maxLength={500}
                  defaultValue={doctor?.bio ?? ""}
                  description="Up to 500 characters."
                  focusRing
                />
                <Row horizontal="end">
                  <SubmitButton variant="primary">Save and continue</SubmitButton>
                </Row>
              </Column>
            </form>
          ) : null}

          {step === "locations" ? (
            <Column gap="24">
              {locations.length === 0 ? (
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  No locations yet. Add your first branch below.
                </Text>
              ) : (
                <Column gap="0">
                  {locations.map((location, index) => (
                    <Column
                      key={location.id}
                      gap="16"
                      paddingTop={index === 0 ? undefined : "20"}
                      borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
                    >
                      <Row horizontal="between" vertical="center" gap="12" wrap>
                        <Heading as="h3" textVariant="heading-strong-s">
                          {location.name}
                        </Heading>
                        {location.is_default ? (
                          <Tag label="Default" tone="success" size="s" />
                        ) : null}
                      </Row>
                      <form action={saveOnboarding}>
                        <Column gap="16">
                          <input type="hidden" name="step" value={step} />
                          <input type="hidden" name="id" value={location.id} />
                          <input type="hidden" name="redirect" value="0" />
                          <Grid columns={2} s={{ columns: 1 }} gap="16">
                            <Input
                              id={`name-${location.id}`}
                              name="name"
                              label="Location name *"
                              defaultValue={location.name}
                              focusRing
                              required
                            />
                            <Input
                              id={`address-${location.id}`}
                              name="address"
                              label="Address *"
                              defaultValue={location.address}
                              focusRing
                              required
                            />
                            <Input
                              id={`map-${location.id}`}
                              name="map"
                              label="Map URL (optional)"
                              type="url"
                              defaultValue={location.map_url ?? ""}
                              focusRing
                            />
                            <Input
                              id={`phone-${location.id}`}
                              name="phone"
                              label="Phone (optional)"
                              type="tel"
                              defaultValue={location.phone ?? ""}
                              focusRing
                            />
                          </Grid>
                          <Row horizontal="end">
                            <SubmitButton variant="secondary" disabled={!doctor}>
                              Save location
                            </SubmitButton>
                          </Row>
                        </Column>
                      </form>
                    </Column>
                  ))}
                </Column>
              )}

              <Column background="page" border radius="l" padding="20" gap="16">
                <Heading as="h3" textVariant="heading-strong-s">
                  Add a location
                </Heading>
                <form action={saveOnboarding}>
                  <Column gap="16">
                    <input type="hidden" name="step" value={step} />
                    <input type="hidden" name="id" value="" />
                    <input type="hidden" name="redirect" value="0" />
                    <Grid columns={2} s={{ columns: 1 }} gap="16">
                      <Input id="name-new" name="name" label="Location name *" focusRing required />
                      <Input id="address-new" name="address" label="Address *" focusRing required />
                      <Input id="map-new" name="map" label="Map URL (optional)" type="url" focusRing />
                      <Input id="phone-new" name="phone" label="Phone (optional)" type="tel" focusRing />
                    </Grid>
                    <Row horizontal="end">
                      <SubmitButton variant="secondary" disabled={!doctor}>
                        Add location
                      </SubmitButton>
                    </Row>
                  </Column>
                </form>
              </Column>

              <Row horizontal="between" vertical="center" gap="16" wrap>
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {locations.length} {locations.length === 1 ? "location" : "locations"} added
                </Text>
                <Button
                  href={locations.length > 0 ? "/onboarding?step=service" : undefined}
                  variant="primary"
                  disabled={locations.length === 0}
                >
                  Continue to service
                </Button>
              </Row>
            </Column>
          ) : null}

          {step === "service" ? (
            <form action={saveOnboarding}>
              <Column gap="20">
                <input type="hidden" name="step" value={step} />
                <Grid columns={2} s={{ columns: 1 }} gap="16">
                  <Input
                    id="service"
                    name="name"
                    label="Service name *"
                    defaultValue={service?.name ?? ""}
                    focusRing
                    required
                  />
                  <Input
                    id="duration"
                    name="duration"
                    label="Duration in minutes *"
                    type="number"
                    min={5}
                    max={240}
                    step={5}
                    defaultValue={String(service?.duration_min ?? 30)}
                    focusRing
                    required
                  />
                </Grid>
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  Slots respect this duration plus a 5-minute buffer.
                </Text>
                <Row horizontal="end">
                  <SubmitButton variant="primary" disabled={!doctor}>
                    Save and continue
                  </SubmitButton>
                </Row>
              </Column>
            </form>
          ) : null}

          {step === "hours" ? (
            <form action={saveOnboarding}>
              <Column gap="16">
                <input type="hidden" name="step" value={step} />
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  Check a day to open it. At least one open day is required; times apply only to
                  open days.
                </Text>
                <Column gap="0">
                  {days.map((day, index) => {
                    const saved = hours.find(({ weekday }) => weekday === index);
                    return (
                      <Row
                        key={day}
                        gap="16"
                        vertical="center"
                        wrap
                        paddingY="12"
                        borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
                      >
                        <Column style={{ minWidth: "8rem" }}>
                          <Checkbox
                            id={`open-${index}`}
                            name={`open-${index}`}
                            label={day}
                            defaultChecked={!!saved}
                          />
                        </Column>
                        <Row gap="8" flex={1} style={{ minWidth: "15rem" }}>
                          <Input
                            id={`start-${index}`}
                            name={`start-${index}`}
                            label="Opens"
                            type="time"
                            size="s"
                            defaultValue={saved?.start_time.slice(0, 5) ?? "09:00"}
                            focusRing
                          />
                          <Input
                            id={`end-${index}`}
                            name={`end-${index}`}
                            label="Closes"
                            type="time"
                            size="s"
                            defaultValue={saved?.end_time.slice(0, 5) ?? "17:00"}
                            focusRing
                          />
                        </Row>
                      </Row>
                    );
                  })}
                </Column>
                <Row horizontal="end">
                  <SubmitButton variant="primary" disabled={!doctor}>
                    Save and continue
                  </SubmitButton>
                </Row>
              </Column>
            </form>
          ) : null}

          {step === "publish" ? (
            <Column gap="20">
              <Column gap="0">
                {reviewRows.map((row, index) => (
                  <Row
                    key={row.label}
                    horizontal="between"
                    vertical="center"
                    gap="16"
                    wrap
                    paddingY="12"
                    borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
                  >
                    <Column gap="2" style={{ minWidth: "12rem" }}>
                      <Text textVariant="label-strong-s">{row.label}</Text>
                      <Text textVariant="body-default-s" onBackground="neutral-weak">
                        {row.value}
                      </Text>
                    </Column>
                    <Row gap="8" vertical="center" wrap>
                      <Tag
                        label={row.complete ? "Done" : "Missing"}
                        tone={row.complete ? "success" : "warning"}
                        size="s"
                      />
                      <Button
                        href={`/onboarding?step=${row.step}`}
                        variant="tertiary"
                        size="s"
                      >
                        Edit
                      </Button>
                    </Row>
                  </Row>
                ))}
              </Column>

              {missing.length > 0 ? (
                <Feedback
                  tone="warning"
                  title="Almost there"
                  description={`Before publishing, add ${missing.join(", ")}.`}
                />
              ) : null}

              {tenant.status === "active" ? (
                <Column gap="16">
                  <Feedback
                    tone="success"
                    title="Your page is live"
                    description={hostname}
                  />
                  <Row gap="8" wrap>
                    <Button href={`https://${hostname}`}>Open your page</Button>
                    <Button href="/dashboard" variant="secondary">
                      Go to dashboard
                    </Button>
                  </Row>
                </Column>
              ) : (
                <form action={saveOnboarding}>
                  <input type="hidden" name="step" value={step} />
                  <input type="hidden" name="redirect" value="0" />
                  <Row horizontal="end">
                    <SubmitButton variant="primary" disabled={missing.length > 0}>
                      Publish page
                    </SubmitButton>
                  </Row>
                </form>
              )}
            </Column>
          ) : null}
        </SurfaceCard>

        {previousStep ? (
          <Row horizontal="start">
            <Button
              href={`/onboarding?step=${previousStep}`}
              variant="tertiary"
              size="s"
              prefixIcon="chevronLeft"
            >
              Back
            </Button>
          </Row>
        ) : null}
      </Column>
    </AuthShell>
  );
}
