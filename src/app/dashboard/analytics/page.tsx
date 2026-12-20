import { Column, Feedback, Grid, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { formatRate } from "@/features/analytics/aggregate";
import { BreakdownBars } from "@/features/analytics/components/BreakdownBars";
import { RangeControl } from "@/features/analytics/components/RangeControl";
import { getAnalytics } from "@/features/analytics/queries";
import { resolveRange } from "@/features/analytics/range";
import { formatDayLabel, todayIn } from "@/features/dashboard/day";
import { getViewer } from "@/features/dashboard/queries";

export const metadata = { title: "Analytics · Klinic" };

type Props = {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
};

export default async function AnalyticsPage({ searchParams }: Props) {
  const result = await getViewer();
  if (result.kind !== "ok") redirect("/login");

  const { viewer, demo } = result;
  const now = new Date();
  const today = todayIn(now);
  const range = resolveRange(await searchParams, today);
  const analytics = await getAnalytics(viewer, range, today, now, demo);
  const own = viewer.role === "doctor";

  const kpis = [
    { label: "Today", value: String(analytics.today) },
    { label: "This week", value: String(analytics.week) },
    { label: "This month", value: String(analytics.month) },
    { label: "Upcoming confirmed", value: String(analytics.upcoming) },
  ];

  const rangeLabel = `${formatDayLabel(range.from)} – ${formatDayLabel(range.to)}`;

  return (
    <Column gap="24">
      {demo ? (
        <Feedback
          tone="warning"
          title="Demo data"
          description="Supabase keys are not set in .env.local."
        />
      ) : null}

      <PageHeader
        eyebrow="Analytics"
        title={own ? "Your numbers" : "Clinic numbers"}
        description="Bookings, cancellations and load per doctor and location. Blocked time is not counted."
      />

      <Grid
        className="cb-dash-stats"
        background="neutral-alpha-weak"
        border
        radius="l"
        columns={4}
        m={{ columns: 2 }}
        s={{ columns: 2 }}
        gap="1px"
        aria-label="Bookings at a glance"
      >
        {kpis.map((kpi) => (
          <Column
            key={kpi.label}
            className="cb-dash-stat"
            background="surface"
            gap="2"
            padding="16"
          >
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {kpi.label}
            </Text>
            <Text textVariant="heading-strong-l" className="cb-tabular">
              {kpi.value}
            </Text>
          </Column>
        ))}
      </Grid>

      <RangeControl range={range} />

      <Column gap="4">
        <Text textVariant="label-default-s" onBackground="neutral-weak">
          Selected range
        </Text>
        <Text textVariant="heading-strong-s" className="cb-tabular">
          {rangeLabel}
        </Text>
      </Column>

      <Grid
        className="cb-dash-stats"
        background="neutral-alpha-weak"
        border
        radius="l"
        columns={2}
        gap="1px"
      >
        <Column className="cb-dash-stat" background="surface" gap="2" padding="16">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            Bookings in range
          </Text>
          <Text textVariant="heading-strong-l" className="cb-tabular">
            {analytics.rangeTotal}
          </Text>
        </Column>
        <Column className="cb-dash-stat" background="surface" gap="2" padding="16">
          <Text textVariant="label-default-s" onBackground="neutral-weak">
            Cancellation rate
          </Text>
          <Text textVariant="heading-strong-l" className="cb-tabular">
            {formatRate(analytics.cancellation.rate)}
          </Text>
          <Text textVariant="body-default-xs" onBackground="neutral-weak" className="cb-tabular">
            {analytics.cancellation.cancelled} cancelled of {analytics.cancellation.total}
          </Text>
        </Column>
      </Grid>

      {analytics.rangeTotal === 0 ? (
        <Column className="cb-card" padding="24" gap="8">
          <Text textVariant="heading-strong-s">No bookings in this range</Text>
          <Text textVariant="body-default-s" onBackground="neutral-weak">
            Pick a different range, or share your clinic page to start taking bookings.
          </Text>
        </Column>
      ) : (
        <Grid columns={own ? 1 : 2} m={{ columns: 1 }} gap="16">
          {own ? null : (
            <BreakdownBars
              title="Bookings per doctor"
              description="Confirmed and cancelled bookings in the selected range."
              rows={analytics.byDoctor}
              empty="No doctors yet."
            />
          )}
          <BreakdownBars
            title="Bookings per location"
            description="Where patients booked in the selected range."
            rows={analytics.byLocation}
            empty="No locations yet."
          />
        </Grid>
      )}
    </Column>
  );
}
