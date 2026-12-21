import { Column, Heading, Text } from "@once-ui-system/core";

import type { BreakdownRow } from "../aggregate";

import styles from "./analytics.module.css";

type Props = {
  title: string;
  description: string;
  rows: BreakdownRow[];
  empty: string;
};

const percent = (share: number) => `${Math.round(share * 100)}%`;

/** A titled list of CSS bars; widths are each row's share of the total. */
export function BreakdownBars({ title, description, rows, empty }: Props) {
  const hasData = rows.some((row) => row.count > 0);

  return (
    <Column className="cb-card" padding="24" gap="16" fillWidth>
      <Column gap="4">
        <Heading as="h2" textVariant="heading-strong-m">
          {title}
        </Heading>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {description}
        </Text>
      </Column>

      {hasData ? (
        <ul className={styles.list}>
          {rows.map((row) => (
            <li key={row.id} className={styles.row}>
              <span className={styles.label}>
                <span className={styles.name}>{row.name}</span>
                <span className={styles.value}>
                  {row.count} · {percent(row.share)}
                </span>
              </span>
              <span className={styles.track} aria-hidden="true">
                <span
                  className={styles.fill}
                  style={{ width: percent(row.share), display: "block" }}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {empty}
        </Text>
      )}
    </Column>
  );
}
