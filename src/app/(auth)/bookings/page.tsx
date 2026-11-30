import { Button, Column, Feedback, Logo, Row, Text } from "@once-ui-system/core";

import { AccountMenu } from "@/components/account-menu";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { SurfaceCard } from "@/components/surface-card";
import { getPatientBookings } from "@/features/auth/patient-bookings";
import { getSessionProfile } from "@/features/auth/session";
import { APP_MONOGRAM, APP_NAME } from "@/lib/brand";

const cairoDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  dateStyle: "medium",
  timeStyle: "short",
});

function nameOf(relation: { name: string } | { name: string }[] | null) {
  return (Array.isArray(relation) ? relation[0] : relation)?.name;
}

export default async function BookingsPage() {
  const bookings = await getPatientBookings().catch(() => undefined);
  const profile = await getSessionProfile();

  return (
    <Column
      as="main"
      fillWidth
      horizontal="center"
      paddingY="48"
      paddingX="24"
      style={{ minHeight: "100dvh" }}
    >
      <Column maxWidth="m" gap="24">
        <Row horizontal="between" vertical="center" gap="16" wrap>
          <Logo text={APP_NAME} monogram={APP_MONOGRAM} tone="brand" href="/" />
          {profile ? <AccountMenu profile={profile} /> : null}
        </Row>
        <PageHeader
          eyebrow="Your account"
          title="My bookings"
          description="All times are shown in Cairo time."
        />

        {bookings === null ? (
          <SurfaceCard>
            <Text textVariant="body-default-m" onBackground="neutral-weak">
              Sign in with the email you used for a booking to see everything in one place.
            </Text>
            <Row>
              <Button href="/login" variant="primary">
                Sign in by email
              </Button>
            </Row>
          </SurfaceCard>
        ) : null}

        {bookings === undefined ? (
          <Feedback
            tone="danger"
            title="Bookings could not be loaded"
            description="Try again in a moment."
          />
        ) : null}

        {bookings?.length === 0 ? (
          <SurfaceCard>
            <Text textVariant="body-default-m" onBackground="neutral-weak">
              No bookings are linked to this account yet. Use your confirmation link to manage a
              guest booking.
            </Text>
          </SurfaceCard>
        ) : null}

        {!!bookings?.length ? (
          <Column as="ul" background="surface" border radius="l">
            {bookings.map((booking, index) => (
              <Row
                as="li"
                key={booking.id}
                padding="16"
                gap="16"
                vertical="center"
                horizontal="between"
                wrap
                borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
              >
                <Column gap="4" style={{ minWidth: "14rem" }}>
                  <Text textVariant="body-strong-s">
                    {nameOf(booking.services) || "Appointment"}
                  </Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {[nameOf(booking.doctors), nameOf(booking.locations)]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                  <Text textVariant="body-default-s" className="cb-tabular">
                    <time dateTime={booking.start_at}>
                      {cairoDate.format(new Date(booking.start_at))}
                    </time>
                  </Text>
                </Column>
                <Row gap="12" vertical="center" wrap>
                  <StatusBadge status={booking.status} />
                  {booking.status === "confirmed" ? (
                    <Button
                      href={`/booking/${encodeURIComponent(booking.manage_token)}`}
                      variant="secondary"
                      size="s"
                    >
                      Manage booking
                    </Button>
                  ) : null}
                </Row>
              </Row>
            ))}
          </Column>
        ) : null}
      </Column>
    </Column>
  );
}
