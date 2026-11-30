import { Column, Grid, Row } from "@once-ui-system/core";

import { SkeletonBlock, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <Column as="main" fillWidth aria-busy="true" aria-label="Loading clinic page">
      <header className="cb-public-header">
        <Row
          className="cb-container cb-public-header-inner"
          vertical="center"
          horizontal="between"
          gap="16"
          wrap
        >
          <SkeletonBlock width={140} height={30} radius="s" />
          <SkeletonBlock width={150} height={38} radius="full" />
        </Row>
      </header>

      <Column className="cb-container" paddingY="48" gap="56">
        <Column gap="12">
          <SkeletonBlock width={100} height={12} />
          <SkeletonBlock width="58%" height={44} radius="s" />
          <SkeletonBlock width="76%" height={16} />
        </Column>

        <Column className="cb-card" padding="24" gap="16">
          <SkeletonBlock width={160} height={12} />
          <SkeletonBlock width="42%" height={24} radius="s" />
          <SkeletonText lines={2} />
          <SkeletonBlock height={48} radius="m" />
        </Column>

        <Column gap="24">
          <Row gap="20" vertical="center" wrap>
            <SkeletonBlock width={112} height={112} radius="full" />
            <Column gap={10} flex={1} style={{ minWidth: "16rem" }}>
              <SkeletonBlock width={92} height={24} radius="full" />
              <SkeletonBlock width="44%" height={34} radius="s" />
              <SkeletonBlock width="28%" height={16} />
            </Column>
          </Row>
          <SkeletonText lines={3} />

          <Grid columns={2} s={{ columns: 1 }} gap="16">
            {[0, 1].map((index) => (
              <Column key={index} className="cb-card" padding="24" gap="12">
                <Row horizontal="between" vertical="start" gap="12" wrap>
                  <SkeletonBlock width="46%" height={22} radius="s" />
                  <SkeletonBlock width={92} height={24} radius="full" />
                </Row>
                <SkeletonBlock width="78%" height={14} />
                <SkeletonBlock width="100%" height={1} />
                {[0, 1, 2].map((row) => (
                  <Row key={row} horizontal="between" gap="16">
                    <SkeletonBlock width={90} height={12} />
                    <SkeletonBlock width={110} height={12} />
                  </Row>
                ))}
              </Column>
            ))}
          </Grid>

          <Column className="cb-card" padding="24" gap="16">
            <SkeletonBlock width={160} height={22} radius="s" />
            <SkeletonBlock width="52%" height={14} />
            <SkeletonBlock height={48} radius="m" />
            <Row gap="8" wrap>
              {[0, 1, 2, 3].map((index) => (
                <SkeletonBlock key={index} width={82} height={44} radius="m" />
              ))}
            </Row>
          </Column>
        </Column>
      </Column>
    </Column>
  );
}
