import { Column, Grid, Row } from "@once-ui-system/core";

import {
  FormCardSkeleton,
  ListRowsSkeleton,
  PageHeaderSkeleton,
  SkeletonBlock,
} from "@/components/skeletons";

export function DashboardTabsSkeleton() {
  return (
    <Column gap="4" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <Row
          key={index}
          gap="12"
          paddingY="12"
          paddingX={14}
          style={{ border: "1px solid transparent", borderRadius: "var(--radius-m)" }}
        >
          <SkeletonBlock width={32} height={32} radius="full" />
          <Column gap={6} flex={1}>
            <SkeletonBlock width="46%" height={14} />
            <SkeletonBlock width="76%" height={11} />
          </Column>
        </Row>
      ))}
    </Column>
  );
}

export function DashboardDaySkeleton() {
  return (
    <Column gap="24" aria-busy="true" aria-label="Loading dashboard">
      <PageHeaderSkeleton actions />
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
        <Row gap="8" wrap>
          {[0, 1, 2, 3, 4].map((index) => (
            <SkeletonBlock key={index} width={52} height={52} radius="m" />
          ))}
        </Row>
        <SkeletonBlock width={180} height={40} radius="m" />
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
        {[0, 1, 2, 3].map((index) => (
          <Column key={index} background="surface" gap="8" padding="16">
            <SkeletonBlock width="56%" height={12} />
            <SkeletonBlock width={40} height={28} radius="s" />
          </Column>
        ))}
      </Grid>
      <Grid columns={2} gap="16" m={{ columns: 2 }} s={{ columns: 1 }}>
        {[0, 1].map((column) => (
          <Column key={column} className="cb-card" padding="16" gap="12">
            <SkeletonBlock width="52%" height={20} radius="s" />
            {[0, 1, 2].map((row) => (
              <Column
                key={row}
                className="cb-rail"
                border="neutral-alpha-weak"
                radius="m"
                padding="12"
                gap={6}
              >
                <Row horizontal="between" vertical="center" gap="8">
                  <SkeletonBlock width={74} height={12} />
                  <SkeletonBlock width={68} height={20} radius="full" />
                </Row>
                <SkeletonBlock width="46%" height={14} />
                <SkeletonBlock width="64%" height={11} />
              </Column>
            ))}
          </Column>
        ))}
      </Grid>
      <Column gap="12">
        <Row horizontal="between" vertical="end" gap="16">
          <SkeletonBlock width={140} height={24} radius="s" />
          <SkeletonBlock width={60} height={14} />
        </Row>
        <ListRowsSkeleton rows={4} />
      </Column>
    </Column>
  );
}

export function DashboardFrameSkeleton() {
  return (
    <div className="cb-dashboard-shell" aria-busy="true" aria-label="Loading dashboard">
      <DashboardTabsSkeleton />
      <div className="cb-dashboard-content">
        <DashboardDaySkeleton />
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <Column gap="24" aria-busy="true" aria-label="Loading settings">
      <PageHeaderSkeleton />
      <Row gap="8" wrap>
        {[0, 1].map((index) => (
          <SkeletonBlock key={index} width={120} height={36} radius="full" />
        ))}
      </Row>
      <FormCardSkeleton fields={2} />
      <FormCardSkeleton fields={2} />
      <FormCardSkeleton fields={4} />
      <FormCardSkeleton fields={7} />
    </Column>
  );
}

export function TeamSkeleton() {
  return (
    <Column gap="24" aria-busy="true" aria-label="Loading team">
      <PageHeaderSkeleton />
      <Column gap="12">
        <SkeletonBlock width={110} height={24} radius="s" />
        <ListRowsSkeleton rows={2} />
        <FormCardSkeleton fields={2} />
      </Column>
      <Column gap="12">
        <SkeletonBlock width={80} height={24} radius="s" />
        <ListRowsSkeleton rows={2} />
        <FormCardSkeleton fields={2} />
      </Column>
    </Column>
  );
}
