"use client";

import { Button, Column, Heading, Row, Text } from "@once-ui-system/core";
import { useActionState } from "react";

import type { ActionState } from "../types";

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;

export const IDLE: ActionState = { status: "idle" };

/** A card with a form, a save button and the result message. */
export function SettingsForm({
  title,
  description,
  action,
  submitLabel = "Save",
  children,
}: {
  title?: string;
  description?: string;
  action: Action;
  submitLabel?: string;
  children: (state: ActionState) => React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, IDLE);

  return (
    <Column as="form" action={formAction} className="cb-card" padding="24" gap="16" noValidate>
      {title ? (
        <Column gap="4">
          <Heading as="h2" variant="heading-strong-m">
            {title}
          </Heading>
          {description ? <Text onBackground="neutral-weak">{description}</Text> : null}
        </Column>
      ) : null}
      {children(state)}
      <Row gap="12" vertical="center" wrap>
        <Button type="submit" variant="primary" size="m" loading={pending}>
          {submitLabel}
        </Button>
        <FormMessage state={state} />
      </Row>
    </Column>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (state.status === "idle" || !state.message) return null;
  return (
    <span
      role={state.status === "error" ? "alert" : "status"}
      className={`cb-status cb-status-${state.status === "error" ? "danger" : "success"}`}
    >
      {state.message}
    </span>
  );
}
