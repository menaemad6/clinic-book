import { Button, Column, Heading, Text } from "@once-ui-system/core";
import { getPatientBookings } from "@/features/auth/patient-bookings";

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
  return (
    <Column as="main" fillWidth horizontal="center" padding="24">
      <Column fillWidth maxWidth="s" padding="24" gap="20" background="surface" border radius="l">
        <Heading as="h1">My bookings</Heading>
        {bookings === null && <Button href="/login">Sign in by email</Button>}
        {bookings === undefined && (
          <Text role="alert">Bookings could not be loaded. Try again later.</Text>
        )}
        {bookings?.length === 0 && (
          <Text>
            No bookings are linked to this account yet. Use your confirmation link to manage a guest
            booking.
          </Text>
        )}
        {!!bookings?.length && <Text>All times are shown in Cairo time.</Text>}
        {bookings?.map((booking) => (
          <Column key={booking.id} padding="16" gap="8" border radius="m">
            <Heading as="h2">{nameOf(booking.services) || "Appointment"}</Heading>
            <Text>
              {[nameOf(booking.doctors), nameOf(booking.locations)].filter(Boolean).join(" · ")}
            </Text>
            <Text>
              <time dateTime={booking.start_at}>
                {cairoDate.format(new Date(booking.start_at))}
              </time>{" "}
              · {booking.status}
            </Text>
            {booking.status === "confirmed" && (
              <Button
                href={`/booking/${encodeURIComponent(booking.manage_token)}`}
                variant="secondary"
              >
                Manage booking
              </Button>
            )}
          </Column>
        ))}
      </Column>
    </Column>
  );
}
