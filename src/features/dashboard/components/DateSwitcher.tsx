import { Button, Heading, Row } from "@once-ui-system/core";

import { formatDayLabel, shiftDay } from "../day";
import { dashboardHref } from "../view";

type Props = {
  day: string;
  today: string;
  locationId: string | null;
};

export function DateSwitcher({ day, today, locationId }: Props) {
  return (
    <Row gap="12" vertical="center" wrap>
      <Row gap="8">
        <Button
          variant="secondary"
          size="s"
          prefixIcon="chevronLeft"
          href={dashboardHref(shiftDay(day, -1), locationId)}
          aria-label="Previous day"
        />
        <Button
          variant="secondary"
          size="s"
          href={dashboardHref(today, locationId)}
          disabled={day === today}
        >
          Today
        </Button>
        <Button
          variant="secondary"
          size="s"
          prefixIcon="chevronRight"
          href={dashboardHref(shiftDay(day, 1), locationId)}
          aria-label="Next day"
        />
      </Row>
      <Heading as="h2" textVariant="heading-strong-m" className="cb-tabular">
        <time dateTime={day}>{formatDayLabel(day)}</time>
      </Heading>
    </Row>
  );
}
