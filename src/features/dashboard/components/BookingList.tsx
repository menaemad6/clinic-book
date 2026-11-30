import { Column, Heading, Row, Text } from "@once-ui-system/core";

import { formatTime } from "../day";
import type { DashboardBooking, DashboardDoctor } from "../types";
import { StatusPill } from "./StatusPill";

type Props = {
  bookings: DashboardBooking[];
  doctors: DashboardDoctor[];
};

export function BookingList({ bookings, doctors }: Props) {
  const doctorName = new Map(doctors.map((doctor) => [doctor.id, doctor.name]));
  const showDoctor = doctors.length > 1;

  return (
    <Column gap="12">
      <Row horizontal="between" vertical="end" gap="16" wrap>
        <Heading as="h2" textVariant="heading-strong-m">
          Bookings
        </Heading>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {bookings.length} {bookings.length === 1 ? "entry" : "entries"}
        </Text>
      </Row>

      {bookings.length === 0 ? (
        <Column className="cb-card" padding="24" gap="4">
          <Text textVariant="body-strong-s">No bookings for this day</Text>
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            Online and walk-in bookings will appear here.
          </Text>
        </Column>
      ) : (
        <Column as="ul" className="cb-card" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {bookings.map((booking, index) => (
            <Row
              as="li"
              key={booking.id}
              paddingY="16"
              paddingX="16"
              gap="16"
              wrap
              vertical="center"
              borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
            >
              <Text textVariant="label-strong-s" className="cb-tabular" style={{ minWidth: "3.5rem" }}>
                <time dateTime={booking.startAt}>{formatTime(booking.startAt)}</time>
              </Text>
              <Column gap="2" flex={1} style={{ minWidth: "12rem" }}>
                <Text textVariant="body-strong-s">
                  {booking.status === "blocked" ? "Blocked time" : booking.patientName}
                </Text>
                {booking.status === "blocked" ? null : (
                  <Text
                    textVariant="body-default-xs"
                    onBackground="neutral-weak"
                    className="cb-tabular"
                  >
                    {booking.phone} · Age {booking.age}
                  </Text>
                )}
              </Column>
              <Column gap="2" flex={1} style={{ minWidth: "12rem" }}>
                <Text textVariant="body-default-s">
                  {booking.status === "blocked" ? "—" : booking.serviceName}
                </Text>
                <Text textVariant="body-default-xs" onBackground="neutral-weak">
                  {booking.locationName}
                  {showDoctor ? ` · ${doctorName.get(booking.doctorId) ?? ""}` : ""}
                </Text>
              </Column>
              <StatusPill status={booking.status} />
            </Row>
          ))}
        </Column>
      )}
    </Column>
  );
}
