"use client";

import { Checkbox, Column, Input, Row, Text } from "@once-ui-system/core";

import { saveHours } from "../actions";
import { type DayHours, WEEKDAYS } from "../schemas";
import { SettingsForm } from "./SettingsSection";

export function HoursForm({ doctorId, hours }: { doctorId: string; hours: DayHours[] }) {
  const byDay = new Map(hours.map((day) => [day.weekday, day]));

  return (
    <SettingsForm
      title="Working hours"
      description="Weekly schedule in Cairo time. New hours apply to booking slots right away."
      action={saveHours.bind(null, doctorId)}
    >
      {({ errors }) => (
        <Column as="ul" gap="12" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {WEEKDAYS.map((label, weekday) => {
            const day = byDay.get(weekday);
            return (
              <Column as="li" key={label} gap="4">
                <Row gap="12" vertical="center" wrap>
                  <Column style={{ minWidth: "8rem" }}>
                    <Checkbox
                      id={`open-${weekday}`}
                      name={`open-${weekday}`}
                      label={label}
                      defaultChecked={Boolean(day)}
                    />
                  </Column>
                  <Row gap="8" flex={1} style={{ minWidth: "14rem" }}>
                    <Input
                      id={`start-${weekday}`}
                      name={`start-${weekday}`}
                      label="From"
                      type="time"
                      size="s"
                      defaultValue={day?.startTime ?? "10:00"}
                    />
                    <Input
                      id={`end-${weekday}`}
                      name={`end-${weekday}`}
                      label="To"
                      type="time"
                      size="s"
                      defaultValue={day?.endTime ?? "17:00"}
                    />
                  </Row>
                </Row>
                {errors?.[label] ? (
                  <Text variant="body-default-xs" onBackground="danger-weak">
                    {errors[label]}
                  </Text>
                ) : null}
              </Column>
            );
          })}
        </Column>
      )}
    </SettingsForm>
  );
}
