import { Column, Grid, Heading, Row, Text } from "@once-ui-system/core";

import { formatTime } from "../day";
import type { DoctorColumn } from "../view";
import { StatusPill } from "./StatusPill";

export function DayCalendar({ columns }: { columns: DoctorColumn[] }) {
  if (columns.length === 0) {
    return (
      <Column className="cb-card" padding="24" gap="4">
        <Text textVariant="body-strong-s">No doctors to show yet</Text>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          Add a doctor in settings to start seeing the day.
        </Text>
      </Column>
    );
  }

  const wide = Math.min(columns.length, 3) as 1 | 2 | 3;
  const medium = Math.min(columns.length, 2) as 1 | 2;

  return (
    <Grid columns={wide} gap="16" m={{ columns: medium }} s={{ columns: 1 }}>
      {columns.map(({ doctor, bookings }) => (
        <Column key={doctor.id} className="cb-card" padding="16" gap="12" aria-label={doctor.name}>
          <Row horizontal="between" vertical="start" gap="8" wrap>
            <Column gap="2">
              <Heading as="h3" textVariant="heading-strong-s">
                {doctor.name}
              </Heading>
              {doctor.specialty ? (
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {doctor.specialty}
                </Text>
              ) : null}
            </Column>
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
            </Text>
          </Row>

          {bookings.length === 0 ? (
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              No bookings this day.
            </Text>
          ) : (
            <Column as="ul" gap="8" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {bookings.map((booking) => (
                <Column
                  as="li"
                  key={booking.id}
                  className="cb-rail"
                  border="neutral-alpha-weak"
                  radius="m"
                  padding="12"
                  gap="4"
                >
                  <Row horizontal="between" vertical="center" gap="8" wrap>
                    <Text textVariant="label-strong-s" className="cb-tabular">
                      <time dateTime={booking.startAt}>{formatTime(booking.startAt)}</time>
                      {" – "}
                      <time dateTime={booking.endAt}>{formatTime(booking.endAt)}</time>
                    </Text>
                    <StatusPill status={booking.status} />
                  </Row>
                  {booking.status === "blocked" ? null : (
                    <Text textVariant="body-default-s">{booking.patientName}</Text>
                  )}
                  <Text textVariant="body-default-xs" onBackground="neutral-weak">
                    {booking.status === "blocked"
                      ? booking.locationName
                      : `${booking.serviceName} · ${booking.locationName}`}
                  </Text>
                </Column>
              ))}
            </Column>
          )}
        </Column>
      ))}
    </Grid>
  );
}
