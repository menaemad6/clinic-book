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

const PROMPTS = ["Skin rash", "Chest pain", "Child fever", "Back pain"];

function initialsOf(name: string) {
  const clean = name.replace(/^(dr\.?|prof\.?|professor|consultant)\s+/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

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
  const urgencyTone = result?.urgency === "soon" ? "warning" : "info";
  const urgencyLabel = result?.urgency === "soon" ? "See soon" : "Routine";

  return (
    <section className="cb-ai-panel" aria-labelledby="cb-ai-title">
      <div className="cb-ai-head">
        <div className="cb-ai-identity">
          <span className="cb-ai-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <path
                d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5 10.1 12.8 4.5 10.9 10.1 9 12 3.5Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <div className="cb-ai-identity-text">
            <span className="cb-ai-badge">AI assistant</span>
            <span className="cb-ai-status">
              <span className="cb-ai-dot" aria-hidden="true" />
              Ready · booking guidance only
            </span>
          </div>
        </div>
        <Text textVariant="body-default-s" onBackground="neutral-weak" className="cb-ai-powered">
          Klinic AI
        </Text>
      </div>

      <Column gap="4">
        <Heading as="h2" textVariant="heading-strong-l" id="cb-ai-title">
          Not sure who to book?
        </Heading>
        <Text textVariant="body-default-m" onBackground="neutral-weak" className="cb-prose">
          Describe what is going on in your own words. We will suggest the right doctor at this
          clinic.
        </Text>
      </Column>

      <div className="cb-ai-composer">
        <label htmlFor={inputId} className="cb-ai-label">
          What brings you in?
        </label>
        <textarea
          id={inputId}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="For example: itchy skin rash for a week"
          className="cb-ai-textarea"
        />

        <div className="cb-ai-composer-foot">
          <div className="cb-ai-prompts" aria-label="Example descriptions">
            {PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="cb-ai-chip"
                onClick={() => setText(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
          <Button type="button" variant="primary" loading={loading} onClick={submit}>
            Suggest a doctor
          </Button>
        </div>
      </div>

      <Text textVariant="body-default-s" onBackground="neutral-weak" className="cb-ai-note">
        This is a booking suggestion, not a diagnosis. See the doctor.
      </Text>

      {error ? (
        <Text role="alert" onBackground="danger-weak">
          {error}
        </Text>
      ) : null}

      {result?.urgency === "emergency" ? (
        <div role="alert" className="cb-ai-emergency">
          <span className="cb-ai-emergency-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <path
                d="M12 3.5 22 20H2L12 3.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M12 9v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="12" cy="17" r="1" fill="currentColor" />
            </svg>
          </span>
          <span>Go to the nearest emergency room now. Do not wait for a booking.</span>
        </div>
      ) : null}

      {result && result.urgency !== "emergency" ? (
        suggested ? (
          <div className="cb-ai-result">
            <div className="cb-ai-result-head">
              <div className="cb-ai-result-person">
                <span className="cb-ai-result-avatar" aria-hidden="true">
                  {initialsOf(suggested.name)}
                </span>
                <div>
                  <Text textVariant="body-strong-m">{suggested.name}</Text>
                  <Text textVariant="body-default-s" onBackground="neutral-weak">
                    {suggested.specialty} · {suggested.serviceName}
                  </Text>
                </div>
              </div>
              <span className={`cb-status cb-status-${urgencyTone}`}>{urgencyLabel}</span>
            </div>
            <Text textVariant="body-default-m" className="cb-ai-reason">
              {result.reason}
            </Text>
            <Row horizontal="end">
              <Button href={suggested.bookingHref} variant="primary" size="s">
                Book this
              </Button>
            </Row>
          </div>
        ) : (
          <Column gap="8" background="page" border radius="m" padding="16">
            <Text textVariant="body-default-m">{result.reason}</Text>
            <Text textVariant="body-default-s" onBackground="neutral-weak">
              Choose one of the doctors above to continue.
            </Text>
          </Column>
        )
      ) : null}
    </section>
  );
}
