import { Column, Heading, Row, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { BookingList } from "@/features/dashboard/components/BookingList";
import { DateSwitcher } from "@/features/dashboard/components/DateSwitcher";
import { DayCalendar } from "@/features/dashboard/components/DayCalendar";
import { LocationFilter } from "@/features/dashboard/components/LocationFilter";
import { parseDay, todayIn } from "@/features/dashboard/day";
import { getDashboardDay, getViewer } from "@/features/dashboard/queries";
import { buildDayView } from "@/features/dashboard/view";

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
          {result.viewer.role === "doctor" ? "Your day" : "Clinic day"}
        </Heading>
      </Column>

      <Row gap="16" horizontal="between" vertical="end" wrap>
        <DateSwitcher day={day} today={today} locationId={view.locationId} />
        {data.locations.length > 1 ? (
          <Column style={{ minWidth: "14rem" }}>
            <LocationFilter day={day} locations={data.locations} value={view.locationId} />
          </Column>
        ) : null}
      </Row>

      <DayCalendar columns={view.columns} />
      <BookingList bookings={view.bookings} doctors={data.doctors} />
    </Column>
  );
}
