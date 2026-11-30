import { Column, Grid, Row } from "@once-ui-system/core";

import { SkeletonBlock, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <Column as="main" fillWidth aria-busy="true" aria-label="Loading page">
      <header style={{ borderBottom: "1px solid var(--cb-line)" }}>
        <Row
          className="cb-container"
          paddingY="20"
          horizontal="between"
          vertical="center"
          gap="24"
        >
          <SkeletonBlock width={108} height={34} radius="s" />
          <Row gap="16" vertical="center">
            <SkeletonBlock width={96} height={16} />
            <SkeletonBlock width={68} height={16} />
            <SkeletonBlock width={48} height={16} />
            <SkeletonBlock width={128} height={40} radius="full" />
            <SkeletonBlock width={128} height={40} radius="full" />
          </Row>
        </Row>
      </header>

      <section className="cb-section">
        <div className="cb-container">
          <Column gap="24" horizontal="center">
            <SkeletonBlock width="58%" height={64} radius="s" />
            <SkeletonBlock width="52%" height={64} radius="s" />
            <Column gap="8" horizontal="center" style={{ width: "100%" }}>
              <SkeletonBlock width="48%" height={16} />
              <SkeletonBlock width="42%" height={16} />
            </Column>
            <Row gap="16" wrap>
              <SkeletonBlock width={168} height={48} radius="full" />
              <SkeletonBlock width={190} height={48} radius="full" />
            </Row>
            <SkeletonBlock height={420} radius="xl" />
          </Column>
        </div>
      </section>

      <section className="cb-section">
        <div className="cb-container">
          <Column gap="12" horizontal="center">
            <SkeletonBlock width={120} height={12} />
            <SkeletonBlock width="46%" height={38} radius="s" />
            <SkeletonText lines={2} width="48%" lastWidth="34%" />
          </Column>
          <Grid columns={2} s={{ columns: 1 }} gap="32" style={{ marginTop: 56 }}>
            {[0, 1, 2, 3].map((index) => (
              <Column key={index} className="cb-card" padding="32" gap="20">
                <SkeletonBlock height={260} radius="m" />
                <SkeletonBlock width="46%" height={24} radius="s" />
                <SkeletonText lines={2} />
              </Column>
            ))}
          </Grid>
        </div>
      </section>
    </Column>
  );
}
