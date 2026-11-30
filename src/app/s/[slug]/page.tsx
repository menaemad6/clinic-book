import { Button, Column, Grid, Heading, Logo, Row, Tag, Text } from "@once-ui-system/core";
import { notFound } from "next/navigation";

import { SectionHeading } from "@/components/section-heading";
import { AiSuggestionPanel } from "@/features/ai/AiSuggestionPanel";
import BookingForm from "@/features/booking/ui/booking-form";
import DoctorProfile from "@/features/doctor-page/doctor-profile";
import { groupBookableDoctors } from "@/features/doctor-page/public-page-model";
import { createClient } from "@/lib/supabase/server";

type DoctorPageProps = {
  params: Promise<{ slug: string }>;
};

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default async function DoctorPage({ params }: DoctorPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("id, name, slug, type, status")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (tenantError || !tenant) {
    notFound();
  }

  const { data: doctors, error: doctorsError } = await supabase
    .from("doctors")
    .select("id, name, specialty, bio, phone, photo_url")
    .eq("tenant_id", tenant.id);

  if (doctorsError) {
    throw new Error("Unable to load clinic doctors.");
  }

  if (!doctors?.length) {
    notFound();
  }

  const doctorIds = doctors.map((doctor) => doctor.id);

  const [
    { data: locations, error: locationsError },
    { data: services, error: servicesError },
    { data: workingHours, error: hoursError },
    { data: page },
  ] = await Promise.all([
    supabase
      .from("locations")
      .select("id, doctor_id, name, address, map_url, phone, is_default")
      .eq("tenant_id", tenant.id)
      .in("doctor_id", doctorIds)
      .order("is_default", { ascending: false }),

    supabase
      .from("services")
      .select("id, doctor_id, name, duration_min, is_default")
      .eq("tenant_id", tenant.id)
      .in("doctor_id", doctorIds)
      .order("is_default", { ascending: false }),

    supabase
      .from("working_hours")
      .select("doctor_id, weekday, start_time, end_time, location_id")
      .eq("tenant_id", tenant.id)
      .in("doctor_id", doctorIds)
      .order("weekday"),

    supabase
      .from("tenant_pages")
      .select("subheadline, about, cta_label")
      .eq("tenant_id", tenant.id)
      .maybeSingle(),
  ]);

  if (locationsError || servicesError || hoursError) {
    throw new Error("Unable to load clinic information.");
  }

  const { bookable, bookableItems, aiDoctors } = groupBookableDoctors(
    doctors,
    locations,
    services,
    workingHours,
  );
  const firstBookable = bookableItems[0];

  const defaultLocation =
    locations?.find((location) => location.is_default) ?? locations?.[0] ?? null;
  const defaultPhone =
    defaultLocation?.phone ?? doctors.find((doctor) => doctor.phone)?.phone ?? null;
  const locationCount = locations?.length ?? 0;
  const serviceDuration = firstBookable?.defaultService?.duration_min;
  const subheadline =
    page?.subheadline?.trim() || "A calm place to find a doctor and book your next appointment.";
  const about = page?.about?.trim() || "";
  const ctaLabel = page?.cta_label?.trim() || "Book an appointment";
  const typeLabel = tenant.type === "clinic" ? "CLINIC" : "PRIVATE PRACTICE";

  return (
    <Column as="main" fillWidth>
      <header className="cb-public-header">
        <Row
          className="cb-container cb-public-header-inner"
          vertical="center"
          horizontal="between"
          gap="16"
          wrap
        >
          <Logo text={tenant.name} monogram={tenant.name.slice(0, 1)} tone="brand" />

          <Row gap="4" vertical="center" wrap s={{ hide: true }}>
            <Button href="#doctors" variant="tertiary" size="s">
              Doctors
            </Button>
            {locationCount > 0 ? (
              <Button href="#locations" variant="tertiary" size="s">
                Locations
              </Button>
            ) : null}
            {aiDoctors.length > 0 ? (
              <Button href="#ai-help" variant="tertiary" size="s">
                AI help
              </Button>
            ) : null}
          </Row>

          <Row gap="8" vertical="center" wrap>
            {defaultPhone ? (
              <Row s={{ hide: true }}>
                <Button href={`tel:${defaultPhone}`} variant="tertiary" size="s" prefixIcon="phone">
                  Call
                </Button>
              </Row>
            ) : null}
            {firstBookable ? (
              <Button href={`#booking-${firstBookable.doctor.id}`} variant="secondary" size="s">
                {ctaLabel}
              </Button>
            ) : null}
          </Row>
        </Row>
      </header>

      <section className="cb-public-hero">
        <Column className="cb-container cb-public-hero-grid">
          <Column gap="20" maxWidth="l">
            <Text className="cb-eyebrow">{typeLabel}</Text>
            <Heading as="h1" className="cb-hero-title">
              {tenant.name}
            </Heading>
            <Text textVariant="body-default-l" onBackground="neutral-weak" className="cb-prose">
              {subheadline}
            </Text>
            {about ? (
              <Text textVariant="body-default-m" onBackground="neutral-weak" className="cb-prose">
                {about}
              </Text>
            ) : null}

            <Row gap="12" wrap paddingTop="8">
              {firstBookable ? (
                <Button href={`#booking-${firstBookable.doctor.id}`} size="l">
                  {ctaLabel}
                </Button>
              ) : null}
              {defaultPhone ? (
                <Button
                  href={`tel:${defaultPhone}`}
                  variant="secondary"
                  size="l"
                  prefixIcon="phone"
                >
                  Call the clinic
                </Button>
              ) : null}
            </Row>
          </Column>

          <Column className="cb-hero-facts" gap="16">
            <Text className="cb-eyebrow">AT A GLANCE</Text>

            {defaultLocation ? (
              <Column gap="4">
                <Row horizontal="between" vertical="center" gap="8" wrap>
                  <Text textVariant="label-strong-s">{defaultLocation.name}</Text>
                  {defaultLocation.is_default ? (
                    <Tag label="Main location" tone="success" size="s" />
                  ) : null}
                </Row>
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {defaultLocation.address}
                </Text>
              </Column>
            ) : null}

            <div className="cb-divider" />

            <Row horizontal="between" vertical="center" gap="16">
              <Text textVariant="body-default-s" onBackground="neutral-weak">
                Doctors
              </Text>
              <Text textVariant="body-strong-s">{doctors.length}</Text>
            </Row>
            <Row horizontal="between" vertical="center" gap="16">
              <Text textVariant="body-default-s" onBackground="neutral-weak">
                Locations
              </Text>
              <Text textVariant="body-strong-s">{locationCount}</Text>
            </Row>
            {serviceDuration ? (
              <Row horizontal="between" vertical="center" gap="16">
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  Visit length
                </Text>
                <Text textVariant="body-strong-s">{serviceDuration} min</Text>
              </Row>
            ) : null}
            {defaultPhone ? (
              <Row horizontal="between" vertical="center" gap="16">
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  Phone
                </Text>
                <a className="cb-link" href={`tel:${defaultPhone}`}>
                  {defaultPhone}
                </a>
              </Row>
            ) : null}

            <Text textVariant="body-default-s" onBackground="neutral-weak">
              Times are shown in Africa/Cairo.
            </Text>
          </Column>
        </Column>
      </section>

      <section className="cb-public-section" id="doctors">
        <Column className="cb-container" gap="32">
          <SectionHeading
            eyebrow="THE TEAM"
            title={doctors.length > 1 ? "Meet your doctors" : "Meet your doctor"}
            description="Profiles, specialties and who you will see at the clinic."
          />

          <Column gap="16">
            {bookable.map(({ doctor, defaultService, doctorLocations }) => (
              <Column key={doctor.id} className="cb-card" padding="24" gap="16">
                <DoctorProfile
                  name={doctor.name}
                  specialty={doctor.specialty ?? ""}
                  bio={doctor.bio ?? ""}
                  photoUrl={doctor.photo_url ?? undefined}
                />
                {defaultService && doctorLocations.length > 0 ? (
                  <Row horizontal="end">
                    <Button href={`#booking-${doctor.id}`} variant="secondary" size="s">
                      Book with this doctor
                    </Button>
                  </Row>
                ) : null}
              </Column>
            ))}
          </Column>
        </Column>
      </section>

      <section className="cb-public-section cb-public-section--muted" id="locations">
        <Column className="cb-container" gap="32">
          <SectionHeading
            eyebrow="VISIT US"
            title="Locations & hours"
            description="Choose the branch that suits you. All times are in Cairo time."
          />

          <Column gap="32">
            {bookable.map(({ doctor, doctorLocations, doctorHours, defaultService }) =>
              doctorLocations.length === 0 ? null : (
                <Column key={doctor.id} gap="16">
                  {doctors.length > 1 ? (
                    <Text textVariant="label-strong-s">{doctor.name}</Text>
                  ) : null}
                  <Grid
                    columns={doctorLocations.length > 1 ? 2 : 1}
                    s={{ columns: 1 }}
                    gap="16"
                  >
                    {doctorLocations.map((location) => {
                      const locationHours = doctorHours.filter(
                        (hours) =>
                          hours.location_id === location.id || hours.location_id === null,
                      );

                      return (
                        <Column key={location.id} className="cb-card" padding="24" gap="16">
                          <Row horizontal="between" vertical="start" gap="12" wrap>
                            <Column gap="4">
                              <Heading as="h3" textVariant="heading-strong-s">
                                {location.name}
                              </Heading>
                              <Text textVariant="body-default-s" onBackground="neutral-weak">
                                {location.address}
                              </Text>
                            </Column>
                            {location.is_default ? (
                              <Tag label="Main location" tone="success" size="s" />
                            ) : null}
                          </Row>

                          <Row gap="8" wrap>
                            {location.map_url ? (
                              <Button
                                href={location.map_url}
                                variant="secondary"
                                size="s"
                                suffixIcon="arrowUpRight"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Directions
                              </Button>
                            ) : null}
                            {location.phone ? (
                              <Button
                                href={`tel:${location.phone}`}
                                variant="tertiary"
                                size="s"
                                prefixIcon="phone"
                              >
                                Call
                              </Button>
                            ) : null}
                          </Row>

                          <Column gap="4">
                            <Text textVariant="label-strong-s">Weekly hours</Text>
                            <Grid columns={2} s={{ columns: 1 }} gap="4">
                              {weekdays.map((day, weekday) => {
                                const dayHours = locationHours.filter(
                                  (hours) => hours.weekday === weekday,
                                );
                                return (
                                  <Row key={day} horizontal="between" gap="12">
                                    <Text
                                      textVariant="body-default-s"
                                      onBackground="neutral-weak"
                                    >
                                      {day}
                                    </Text>
                                    <Text
                                      textVariant="body-default-s"
                                      className={dayHours.length > 0 ? "cb-tabular" : undefined}
                                      onBackground={
                                        dayHours.length > 0 ? undefined : "neutral-weak"
                                      }
                                    >
                                      {dayHours.length > 0
                                        ? dayHours
                                            .map(
                                              (hours) =>
                                                `${hours.start_time.slice(0, 5)} – ${hours.end_time.slice(0, 5)}`,
                                            )
                                            .join(", ")
                                        : "Closed"}
                                    </Text>
                                  </Row>
                                );
                              })}
                            </Grid>
                          </Column>

                          {defaultService ? (
                            <Text textVariant="body-default-s" onBackground="neutral-weak">
                              Visit: {defaultService.name} · {defaultService.duration_min} min
                            </Text>
                          ) : null}
                        </Column>
                      );
                    })}
                  </Grid>
                </Column>
              ),
            )}

            {bookable.every((item) => item.doctorLocations.length === 0) ? (
              <Text textVariant="body-default-m" onBackground="neutral-weak">
                No locations are currently available.
              </Text>
            ) : null}
          </Column>
        </Column>
      </section>

      <section className="cb-public-section" id="book">
        <Column className="cb-container" gap="32">
          <SectionHeading
            align="center"
            eyebrow="BOOK ONLINE"
            title="Ready when you are"
            description="Pick a date and time. Your appointment is confirmed instantly."
          />

          {bookableItems.length > 0 ? (
            <Column gap="32">
              {bookableItems.map(({ doctor, defaultService, doctorLocations }) =>
                defaultService ? (
                  <Column key={doctor.id} gap="16">
                    {doctors.length > 1 ? (
                      <Text textVariant="label-strong-s" style={{ textAlign: "center" }}>
                        {doctor.name}
                      </Text>
                    ) : null}
                    <BookingForm
                      doctorId={doctor.id}
                      doctorName={doctor.name}
                      serviceId={defaultService.id}
                      locations={doctorLocations.map((location) => ({
                        id: location.id,
                        name: location.name,
                        address: location.address,
                      }))}
                    />
                  </Column>
                ) : null,
              )}
            </Column>
          ) : (
            <Column className="cb-card" padding="24" gap="8">
              <Text textVariant="body-strong-s">Online booking is not available yet</Text>
              <Text textVariant="body-default-s" onBackground="neutral-weak">
                Call the clinic and the front desk will help you find a time.
              </Text>
              {defaultPhone ? (
                <Row>
                  <Button href={`tel:${defaultPhone}`} variant="secondary" size="s" prefixIcon="phone">
                    Call the clinic
                  </Button>
                </Row>
              ) : null}
            </Column>
          )}
        </Column>
      </section>

      {aiDoctors.length > 0 ? (
        <section className="cb-public-section cb-public-section--muted" id="ai-help">
          <Column className="cb-container" gap="32">
            <SectionHeading
              align="center"
              eyebrow="AI ASSISTANT"
              title="Need a hand choosing?"
              description="Describe what is going on and we will suggest a doctor. This is not a diagnosis."
            />
            <Column fillWidth maxWidth="m" style={{ marginInline: "auto" }}>
              <AiSuggestionPanel tenantId={tenant.id} doctors={aiDoctors} />
            </Column>
          </Column>
        </section>
      ) : null}

      <footer className="cb-container cb-public-footer">
        <Row horizontal="between" vertical="center" gap="16" wrap>
          <Column gap="4">
            <Text textVariant="body-strong-s">{tenant.name}</Text>
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              Booked with Klinic
            </Text>
          </Column>
          <Row gap="8" wrap>
            {defaultPhone ? (
              <Button href={`tel:${defaultPhone}`} variant="tertiary" size="s" prefixIcon="phone">
                Call the clinic
              </Button>
            ) : null}
            {firstBookable ? (
              <Button
                href={`#booking-${firstBookable.doctor.id}`}
                variant="secondary"
                size="s"
              >
                {ctaLabel}
              </Button>
            ) : null}
          </Row>
        </Row>
      </footer>
    </Column>
  );
}
