import { Button, Column, Input, Row, Text } from "@once-ui-system/core";

import { analyticsHref, type AnalyticsRange } from "../range";

import styles from "./analytics.module.css";

type Props = { range: AnalyticsRange };

const PRESETS = [
  { preset: "month", label: "This month" },
  { preset: "30d", label: "Last 30 days" },
] as const;

/**
 * Range presets, a custom from–to form and the CSV export. Plain GET forms:
 * they work with the keyboard and without client JavaScript.
 */
export function RangeControl({ range }: Props) {
  return (
    <Column className="cb-card" padding="16" gap="16" fillWidth>
      <Row horizontal="between" vertical="center" gap="12" wrap>
        <nav className={styles.presets} aria-label="Date range">
          {PRESETS.map((item) => (
            <Button
              key={item.preset}
              href={analyticsHref({ preset: item.preset })}
              variant={range.preset === item.preset ? "primary" : "secondary"}
              size="s"
              aria-current={range.preset === item.preset ? "page" : undefined}
            >
              {item.label}
            </Button>
          ))}
        </nav>

        <form method="get" action="/api/dashboard/bookings/export">
          <input type="hidden" name="from" value={range.from} />
          <input type="hidden" name="to" value={range.to} />
          <Button type="submit" variant="secondary" size="s" prefixIcon="download">
            Export CSV
          </Button>
        </form>
      </Row>

      <form method="get" action="/dashboard/analytics" className={styles.custom}>
        <input type="hidden" name="range" value="custom" />
        <Input
          id="analytics-from"
          name="from"
          label="From"
          type="date"
          defaultValue={range.from}
          required
        />
        <Input
          id="analytics-to"
          name="to"
          label="To"
          type="date"
          defaultValue={range.to}
          required
        />
        <Button type="submit" variant="secondary" size="m">
          Apply range
        </Button>
      </form>

      <Text textVariant="body-default-xs" onBackground="neutral-weak">
        Dates are clinic days in Cairo time. Ranges longer than a year are shortened to the last 366
        days.
      </Text>
    </Column>
  );
}
