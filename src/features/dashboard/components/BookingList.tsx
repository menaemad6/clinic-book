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
      <Heading as="h2" variant="heading-strong-m">
        Bookings
      </Heading>

      {bookings.length === 0 ? (
        <Text onBackground="neutral-weak">No bookings for this day.</Text>
      ) : (
        <Column as="ul" className="cb-card" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {bookings.map((booking, index) => (
            <Row
              as="li"
              key={booking.id}
              padding="12"
              gap="16"
              wrap
              vertical="center"
              borderTop={index === 0 ? undefined : "neutral-alpha-weak"}
            >
              <Text variant="label-strong-s" className="cb-tabular" style={{ minWidth: "3.5rem" }}>
                <time dateTime={booking.startAt}>{formatTime(booking.startAt)}</time>
              </Text>
              <Column gap="2" flex={1} style={{ minWidth: "12rem" }}>
                <Text variant="body-strong-s">
                  {booking.status === "blocked" ? "Blocked time" : booking.patientName}
                </Text>
                {booking.status === "blocked" ? null : (
                  <Text variant="body-default-xs" onBackground="neutral-weak" className="cb-tabular">
                    {booking.phone} · Age {booking.age}
                  </Text>
                )}
              </Column>
              <Column gap="2" flex={1} style={{ minWidth: "12rem" }}>
                <Text variant="body-default-s">
                  {booking.status === "blocked" ? "—" : booking.serviceName}
                </Text>
                <Text variant="body-default-xs" onBackground="neutral-weak">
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
