import { Column, Feedback, Grid, Row, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { BookingList } from "@/features/dashboard/components/BookingList";
import { DateSwitcher } from "@/features/dashboard/components/DateSwitcher";
import { DayActions } from "@/features/dashboard/components/DayActions";
import { DayCalendar } from "@/features/dashboard/components/DayCalendar";
import { LocationFilter } from "@/features/dashboard/components/LocationFilter";
import { formatTime, parseDay, todayIn } from "@/features/dashboard/day";
import { getDashboardDay, getViewer } from "@/features/dashboard/queries";
import { canAddWalkIn, canBlockFor } from "@/features/dashboard/schedule";
import { buildDayView } from "@/features/dashboard/view";

const FIVE_MINUTES = 5 * 60_000;

export const metadata = { title: "Dashboard · Klinic" };

type Props = {
  searchParams: Promise<{ date?: string; location?: string }>;
};

export default async function DashboardPage({ searchParams }: Props) {
  const result = await getViewer();
  if (result.kind !== "ok") redirect("/login");

  const params = await searchParams;
  const now = new Date();
  const today = todayIn(now);
  const day = parseDay(params.date, now);

  const data = await getDashboardDay(result.viewer, day, result.demo);
  const view = buildDayView(data, params.location ?? null);
  const { viewer } = result;
  const nextFiveMinutes = new Date(Math.ceil(now.getTime() / FIVE_MINUTES) * FIVE_MINUTES);

  const appointments = view.bookings.filter((booking) => booking.status !== "blocked");
  const stats = [
    { label: "Appointments", value: appointments.length },
    {
      label: "Confirmed",
      value: appointments.filter((booking) => booking.status === "confirmed").length,
    },
    {
      label: "Cancelled",
      value: appointments.filter((booking) => booking.status === "cancelled").length,
    },
    {
      label: "Blocked",
      value: view.bookings.filter((booking) => booking.status === "blocked").length,
    },
  ];

  return (
    <Column gap="24">
      {result.demo ? (
        <Feedback
          tone="warning"
          title="Demo data"
          description="Supabase keys are not set in .env.local."
        />
      ) : null}

      <PageHeader
        eyebrow="Dashboard"
        title={viewer.role === "doctor" ? "Your day" : "Clinic day"}
        description="See the day, add walk-ins and block time without a paper diary."
        actions={
          <DayActions
            day={day}
            locations={data.locations}
            defaultLocationId={view.locationId}
            defaultTime={day === today ? formatTime(nextFiveMinutes.toISOString()) : "09:00"}
            canWalkIn={canAddWalkIn(viewer)}
            canBlock={canBlockFor(viewer, viewer.doctorId)}
          />
        }
      />

      <Row
        className="cb-dash-toolbar"
        background="surface"
        border
        radius="l"
        padding="16"
        gap="16"
        horizontal="between"
        vertical="end"
        wrap
      >
        <DateSwitcher day={day} today={today} locationId={view.locationId} />
        {data.locations.length > 1 ? (
          <Column style={{ minWidth: "14rem" }}>
            <LocationFilter day={day} locations={data.locations} value={view.locationId} />
          </Column>
        ) : null}
      </Row>

      <Grid
        className="cb-dash-stats"
        background="neutral-alpha-weak"
        border
        radius="l"
        columns={4}
        m={{ columns: 2 }}
        s={{ columns: 2 }}
        gap="1px"
      >
        {stats.map((stat) => (
          <Column key={stat.label} className="cb-dash-stat" background="surface" gap="2" padding="16">
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {stat.label}
            </Text>
            <Text textVariant="heading-strong-l" className="cb-tabular">
              {stat.value}
            </Text>
          </Column>
        ))}
      </Grid>

      <DayCalendar columns={view.columns} />
      <BookingList bookings={view.bookings} doctors={data.doctors} />
    </Column>
  );
}
