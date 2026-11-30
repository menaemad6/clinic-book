import { Column, Row } from "@once-ui-system/core";

import { ListRowsSkeleton, PageHeaderSkeleton, SkeletonBlock } from "@/components/skeletons";

export default function Loading() {
  return (
    <Column
      as="main"
      fillWidth
      horizontal="center"
      paddingY="48"
      paddingX="24"
      style={{ minHeight: "100dvh" }}
      aria-busy="true"
      aria-label="Loading bookings"
    >
      <Column maxWidth="m" gap="24" fillWidth>
        <Row horizontal="between" vertical="center" gap="16" wrap>
          <SkeletonBlock width={120} height={32} radius="s" />
          <SkeletonBlock width={44} height={44} radius="full" />
        </Row>
        <PageHeaderSkeleton />
        <ListRowsSkeleton rows={3} />
      </Column>
    </Column>
  );
}
