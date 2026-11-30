import { Column, Row } from "@once-ui-system/core";

import { SkeletonBlock, SkeletonText } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <header className="cb-public-header">
        <Row
          className="cb-container cb-public-header-inner"
          vertical="center"
          horizontal="between"
          gap="16"
          wrap
        >
          <SkeletonBlock width={108} height={28} radius="s" />
          <SkeletonBlock width={92} height={16} />
        </Row>
      </header>

      <main className="cb-manage-page" aria-busy="true" aria-label="Loading booking">
        <div className="cb-manage-container">
          <header className="cb-manage-header">
            <SkeletonBlock width={190} height={12} />
            <SkeletonBlock width="52%" height={40} radius="s" />
            <SkeletonBlock width="68%" height={16} />
          </header>

          <section className="cb-card cb-manage-card">
            <Row horizontal="between" vertical="start" gap="12" wrap>
              <Column gap="8" flex={1}>
                <SkeletonBlock width={150} height={12} />
                <SkeletonBlock width="46%" height={24} radius="s" />
              </Column>
              <SkeletonBlock width={88} height={24} radius="full" />
            </Row>
            <Column gap={16} style={{ marginTop: 20 }}>
              {[0, 1, 2, 3].map((index) => (
                <Row key={index} horizontal="between" gap="16" wrap>
                  <SkeletonBlock width={110} height={14} />
                  <SkeletonBlock width="52%" height={14} />
                </Row>
              ))}
            </Column>
          </section>

          <section className="cb-card cb-manage-card">
            <SkeletonBlock width={120} height={12} />
            <SkeletonBlock width="44%" height={24} radius="s" />
            <SkeletonText lines={2} />
            <Row gap="8" wrap>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <SkeletonBlock key={index} width={78} height={44} radius="m" />
              ))}
            </Row>
            <SkeletonBlock width={180} height={44} radius="m" />
          </section>
        </div>
      </main>
    </>
  );
}
