"use client";

import { Button, Column, Dialog, Feedback, Input, Row, Select } from "@once-ui-system/core";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";

import { type ActionResult, addWalkIn, blockSlot } from "../actions";
import type { DashboardLocation } from "../types";

type Props = {
  day: string;
  locations: DashboardLocation[];
  defaultLocationId: string | null;
  /** Suggested start time (HH:MM) in clinic time. */
  defaultTime: string;
  canWalkIn: boolean;
  canBlock: boolean;
};

type Mode = "walk-in" | "block" | null;

function plusMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = Math.min((h ?? 0) * 60 + (m ?? 0) + minutes, 23 * 60 + 59);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export function DayActions(props: Props) {
  const [mode, setMode] = useState<Mode>(null);
  if (props.locations.length === 0 || (!props.canWalkIn && !props.canBlock)) return null;

  return (
    <Row gap="8" wrap>
      {props.canWalkIn ? (
        <Button size="s" prefixIcon="plus" onClick={() => setMode("walk-in")}>
          Add walk-in
        </Button>
      ) : null}
      {props.canBlock ? (
        <Button size="s" variant="secondary" prefixIcon="ban" onClick={() => setMode("block")}>
          Block time
        </Button>
      ) : null}
      {mode ? <ActionDialog {...props} mode={mode} onClose={() => setMode(null)} /> : null}
    </Row>
  );
}

function ActionDialog({
  day,
  locations,
  defaultLocationId,
  defaultTime,
  mode,
  onClose,
}: Props & { mode: "walk-in" | "block"; onClose: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [locationId, setLocationId] = useState(defaultLocationId ?? locations[0]?.id ?? "");
  const [from, setFrom] = useState(defaultTime);
  const [to, setTo] = useState(plusMinutes(defaultTime, 30));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");

  const walkIn = mode === "walk-in";

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result: ActionResult = walkIn
        ? await addWalkIn({ day, locationId, time: from, patient: { name, phone, age } })
        : await blockSlot({ day, locationId, from, to });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onClose();
      router.refresh();
    });
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={walkIn ? "Add walk-in" : "Block time"}
      description={
        walkIn
          ? "The walk-in is added to the day like any online booking."
          : "Patients cannot book blocked time from the public page."
      }
    >
      <Column as="form" gap="12" onSubmit={submit} noValidate>
        {error ? <Feedback tone="danger" description={error} /> : null}
        <Select
          id="action-location"
          label="Location"
          value={locationId}
          options={locations.map((location) => ({ value: location.id, label: location.name }))}
          onValueChange={(next) => setLocationId(Array.isArray(next) ? (next[0] ?? "") : next)}
        />
        <Row gap="12" s={{ direction: "column" }}>
          <Input
            id="action-from"
            label={walkIn ? "Time" : "From"}
            type="time"
            required
            value={from}
            onValueChange={setFrom}
          />
          {walkIn ? null : (
            <Input id="action-to" label="To" type="time" required value={to} onValueChange={setTo} />
          )}
        </Row>
        {walkIn ? (
          <>
            <Input
              id="walk-in-name"
              label="Patient name"
              required
              autoComplete="off"
              value={name}
              onValueChange={setName}
            />
            <Row gap="12" s={{ direction: "column" }}>
              <Input
                id="walk-in-phone"
                label="Phone"
                type="tel"
                inputMode="tel"
                required
                value={phone}
                onValueChange={setPhone}
              />
              <Input
                id="walk-in-age"
                label="Age"
                type="number"
                inputMode="numeric"
                min={0}
                max={120}
                required
                value={age}
                onValueChange={setAge}
              />
            </Row>
          </>
        ) : null}
        <Row gap="8" horizontal="end" paddingTop="8">
          <Button type="button" variant="secondary" size="s" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" size="s" loading={pending}>
            {walkIn ? "Add walk-in" : "Block time"}
          </Button>
        </Row>
      </Column>
    </Dialog>
  );
}
