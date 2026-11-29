"use client";

import { Button, Column, Heading, Row, Text } from "@once-ui-system/core";
import { useId, useState } from "react";

import type { AiSuggestion } from "@/features/booking/core/types";

export type AiDoctorOption = {
  id: string;
  name: string;
  specialty: string;
  serviceName: string;
  bookingHref: string;
};

type Props = {
  tenantId: string;
  doctors: AiDoctorOption[];
};

export function AiSuggestionPanel({ tenantId, doctors }: Props) {
  const inputId = useId();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AiSuggestion | null>(null);

  async function submit() {
    const description = text.trim();
    if (description.length < 3) {
      setError("Describe your problem in a few words first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, text: description }),
      });
      if (!response.ok) throw new Error("suggestion failed");
      setResult((await response.json()) as AiSuggestion);
    } catch {
      setError("Could not get a suggestion. Please choose a doctor from the page.");
    } finally {
      setLoading(false);
    }
  }

  const suggested =
    result?.doctorId != null ? doctors.find((doctor) => doctor.id === result.doctorId) : undefined;

  return (
    <section className="cb-card" style={{ padding: "24px", display: "grid", gap: "12px" }}>
      <Text className="cb-eyebrow">NOT SURE WHAT TO BOOK?</Text>
      <Heading as="h3" variant="heading-strong-s">
        Describe your problem
      </Heading>
      <Text onBackground="neutral-weak">
        We will suggest a doctor from this clinic. This is not a diagnosis.
      </Text>

      <label htmlFor={inputId} style={{ fontWeight: 600 }}>
        What brings you in?
      </label>
      <textarea
        id={inputId}
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="For example: itchy skin rash for a week"
        style={{
          width: "100%",
          padding: "12px 14px",
          border: "1px solid var(--neutral-border-strong)",
          borderRadius: "var(--radius-m)",
          background: "var(--surface-background)",
          color: "var(--neutral-on-background-strong)",
          font: "inherit",
          resize: "vertical",
        }}
      />

      <Row gap="12" wrap>
        <Button type="button" variant="primary" loading={loading} onClick={submit}>
          Suggest a doctor
        </Button>
        <Text variant="body-default-s" onBackground="neutral-weak">
          This is a booking suggestion, not a diagnosis. See the doctor.
        </Text>
      </Row>

      {error ? (
        <Text role="alert" onBackground="danger-weak">
          {error}
        </Text>
      ) : null}

      {result?.urgency === "emergency" ? (
        <div role="alert" className="cb-status cb-status-danger" style={{ padding: "14px 16px" }}>
          Go to the nearest emergency room now. Do not wait for a booking.
        </div>
      ) : null}

      {result && result.urgency !== "emergency" ? (
        <Column gap="8" className="cb-card" padding="16">
          {suggested ? (
            <>
              <Heading as="h4" variant="heading-strong-s">
                {suggested.name}
              </Heading>
              <Text onBackground="neutral-weak">
                {suggested.specialty} · {suggested.serviceName}
              </Text>
              <Text>{result.reason}</Text>
              <Button href={suggested.bookingHref} variant="secondary" size="s">
                Book this
              </Button>
            </>
          ) : (
            <>
              <Text>{result.reason}</Text>
              <Text variant="body-default-s" onBackground="neutral-weak">
                Choose one of the doctors above to continue.
              </Text>
            </>
          )}
        </Column>
      ) : null}
    </section>
  );
}
