import { Button, Column, Heading, Input, Text } from "@once-ui-system/core";
import { getOnboardingData } from "@/features/tenant/onboarding-data";
import { missingPublishRequirements } from "@/features/tenant/publish-readiness";
import { saveOnboarding } from "./actions";

const steps = ["profile", "locations", "service", "hours", "publish"] as const;
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; error?: string }>;
}) {
  const query = await searchParams;
  const data = await getOnboardingData().catch(() => undefined);
  if (!data || data.tenant.status === "suspended") {
    return (
      <Column as="main" padding="24" gap="12">
        <Heading as="h1">Set up your practice</Heading>
        <Text>
          {data === undefined
            ? "Practice setup is currently unavailable."
            : "Sign in with your practice owner account to continue."}
        </Text>
      </Column>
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
  const missing = missingPublishRequirements(
    doctor,
    locations.length,
    Number(!!service),
    hours.length,
  );
  const hostname = `${tenant.slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || "clinicbook.app"}`;
  return (
    <Column as="main" fillWidth horizontal="center" padding="24">
      <Column fillWidth maxWidth="s" padding="24" gap="20" background="surface" border radius="l">
        <Heading as="h1">Set up your practice</Heading>
        <nav aria-label="Setup steps">
          <ol>
            {steps.map((item) => (
              <li key={item}>
                <a
                  href={`/onboarding?step=${item}`}
                  aria-current={step === item ? "step" : undefined}
                >
                  {item[0].toUpperCase() + item.slice(1)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {query.error && (
          <Text role="alert">Setup could not be saved. Check the fields and try again.</Text>
        )}
        {step === "profile" && (
          <form action={saveOnboarding}>
            <Column gap="12">
              <input type="hidden" name="step" value={step} />
              {[
                {
                  name: "name",
                  label: "Doctor name",
                  defaultValue: doctor?.name ?? data.user.user_metadata.full_name,
                  required: true,
                  minLength: 2,
                  maxLength: 80,
                },
                {
                  name: "specialty",
                  label: "Specialty",
                  defaultValue: doctor?.specialty ?? "",
                  required: true,
                  minLength: 2,
                  maxLength: 80,
                },
                {
                  name: "bio",
                  label: "Short bio",
                  defaultValue: doctor?.bio ?? "",
                  maxLength: 500,
                },
                {
                  name: "photo",
                  label: "Photo URL",
                  type: "url",
                  defaultValue: doctor?.photo_url ?? "",
                },
              ].map((field) => (
                <Input key={field.name} id={field.name} {...field} />
              ))}
              <Button type="submit">Save profile</Button>
            </Column>
          </form>
        )}
        {step === "locations" && (
          <>
            <Heading as="h2">Locations</Heading>
            {[...locations, null].map((location) => (
              <form action={saveOnboarding} key={location?.id ?? "new"}>
                <Column gap="12">
                  <input type="hidden" name="step" value={step} />
                  <input type="hidden" name="id" value={location?.id ?? ""} />
                  <Heading as="h3">
                    {location
                      ? location.name + (location.is_default ? " (default)" : "")
                      : "Add location"}
                  </Heading>
                  {[
                    {
                      name: "name",
                      label: "Location name",
                      defaultValue: location?.name ?? "",
                      required: true,
                    },
                    {
                      name: "address",
                      label: "Address",
                      defaultValue: location?.address ?? "",
                      required: true,
                    },
                    {
                      name: "map",
                      label: "Map URL",
                      type: "url",
                      defaultValue: location?.map_url ?? "",
                    },
                    {
                      name: "phone",
                      label: "Phone",
                      type: "tel",
                      defaultValue: location?.phone ?? "",
                    },
                  ].map((field) => (
                    <Input
                      key={field.name}
                      id={field.name + "-" + (location?.id ?? "new")}
                      {...field}
                    />
                  ))}
                  <Button type="submit" variant="secondary" disabled={!doctor}>
                    {location ? "Save location" : "Add location"}
                  </Button>
                </Column>
              </form>
            ))}
            {locations.length > 0 && (
              <Button href="/onboarding?step=service">Continue to service</Button>
            )}
          </>
        )}
        {step === "service" && (
          <form action={saveOnboarding}>
            <Column gap="12">
              <input type="hidden" name="step" value={step} />
              <Input
                id="service"
                name="name"
                label="Service name"
                defaultValue={service?.name ?? ""}
                required
              />
              <Input
                id="duration"
                name="duration"
                label="Duration in minutes"
                type="number"
                min={5}
                max={240}
                defaultValue={String(service?.duration_min ?? 30)}
                required
              />
              <Button type="submit" disabled={!doctor}>
                Save service
              </Button>
            </Column>
          </form>
        )}
        {step === "hours" && (
          <form action={saveOnboarding}>
            <Column gap="12">
              <input type="hidden" name="step" value={step} />
              <Text>Times are in Africa/Cairo. Leave a day unchecked if you are closed.</Text>
              {days.map((day, index) => {
                const saved = hours.find(({ weekday }) => weekday === index);
                return (
                  <fieldset key={day}>
                    <legend>{day}</legend>
                    <Column gap="8">
                      <label>
                        <input type="checkbox" name={`open-${index}`} defaultChecked={!!saved} />{" "}
                        Open
                      </label>
                      <label>
                        Opens{" "}
                        <input
                          type="time"
                          name={`start-${index}`}
                          defaultValue={saved?.start_time.slice(0, 5) ?? "09:00"}
                        />
                      </label>
                      <label>
                        Closes{" "}
                        <input
                          type="time"
                          name={`end-${index}`}
                          defaultValue={saved?.end_time.slice(0, 5) ?? "17:00"}
                        />
                      </label>
                    </Column>
                  </fieldset>
                );
              })}
              <Button type="submit" disabled={!doctor}>
                Save hours
              </Button>
            </Column>
          </form>
        )}
        {step === "publish" && (
          <>
            <Heading as="h2">Publish your page</Heading>
            <Text>
              {doctor?.name} · {locations.length} locations · {service?.name ?? "No visit type"} ·{" "}
              {hours.length} working days
            </Text>
            {missing.length > 0 && <Text>Before publishing, add {missing.join(", ")}.</Text>}
            {tenant.status === "active" ? (
              <Button href={`https://${hostname}`}>Open {hostname}</Button>
            ) : (
              <form action={saveOnboarding}>
                <input type="hidden" name="step" value={step} />
                <Button type="submit" disabled={missing.length > 0}>
                  Publish page
                </Button>
              </form>
            )}
          </>
        )}
      </Column>
    </Column>
  );
}
