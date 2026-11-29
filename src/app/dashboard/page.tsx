import { Column, Heading, Row, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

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

export const metadata = { title: "Dashboard · ClinicBook" };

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

  return (
    <Column gap="24">
      {result.demo ? (
        <Text variant="body-default-s" className="cb-status cb-status-warning">
          Demo data: Supabase keys are not set in .env.local.
        </Text>
      ) : null}

      <Column gap="4">
        <span className="cb-eyebrow">Dashboard</span>
        <Heading as="h1" variant="display-strong-xs">
          {viewer.role === "doctor" ? "Your day" : "Clinic day"}
        </Heading>
      </Column>

      <Row gap="16" horizontal="between" vertical="end" wrap>
        <DateSwitcher day={day} today={today} locationId={view.locationId} />
        <Row gap="12" vertical="end" wrap>
          {data.locations.length > 1 ? (
            <Column style={{ minWidth: "14rem" }}>
              <LocationFilter day={day} locations={data.locations} value={view.locationId} />
            </Column>
          ) : null}
          <DayActions
            day={day}
            locations={data.locations}
            defaultLocationId={view.locationId}
            defaultTime={day === today ? formatTime(nextFiveMinutes.toISOString()) : "09:00"}
            canWalkIn={canAddWalkIn(viewer)}
            canBlock={canBlockFor(viewer, viewer.doctorId)}
          />
        </Row>
      </Row>

      <DayCalendar columns={view.columns} />
      <BookingList bookings={view.bookings} doctors={data.doctors} />
    </Column>
  );
}
