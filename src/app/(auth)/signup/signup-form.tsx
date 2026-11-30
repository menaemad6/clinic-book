"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { Button, Checkbox, Column, Feedback, Input, Select, Text } from "@once-ui-system/core";

import { checkSlug, registerDoctor } from "./actions";

export function SignupForm({ domain }: { domain: string }) {
  const [state, action, pending] = useActionState(registerDoctor, null);
  const [slug, setSlug] = useState("");
  const [availability, setAvailability] = useState("");
  const [accountType, setAccountType] = useState("doctor");

  useEffect(() => {
    if (!slug) return;
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const error = await checkSlug(slug);
        if (current) setAvailability(error || "Subdomain available.");
      } catch {
        if (current) setAvailability("Could not check availability.");
      }
    }, 400);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [slug]);

  const available = availability === "Subdomain available.";
  const showAvailability = availability.length > 0;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <Column gap="16">
        <Input
          id="fullName"
          name="fullName"
          label="Full name"
          autoComplete="name"
          minLength={2}
          maxLength={80}
          focusRing
          required
        />
        <Input
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          focusRing
          required
        />
        <Select
          id="account-type"
          label="Account type"
          value={accountType}
          options={[
            { value: "doctor", label: "Doctor" },
            { value: "clinic", label: "Clinic" },
          ]}
          onValueChange={(next) =>
            setAccountType(Array.isArray(next) ? (next[0] ?? "doctor") : next)
          }
        />
        <input type="hidden" name="type" value={accountType} />
        <Input
          id="practice"
          name="practice"
          label="Practice name"
          minLength={2}
          maxLength={80}
          focusRing
          required
        />
        <Input
          id="slug"
          name="slug"
          label="Subdomain"
          value={slug}
          autoCapitalize="none"
          onChange={(event) => {
            setSlug(event.target.value);
            setAvailability("");
          }}
          minLength={3}
          maxLength={30}
          aria-describedby="slug-preview slug-status"
          focusRing
          required
        />
        <Column gap="4">
          <Text id="slug-preview" textVariant="body-default-s" className="cb-mono">
            {slug || "your-slug"}.{domain}
          </Text>
          <Text
            id="slug-status"
            aria-live="polite"
            textVariant="body-default-s"
            onBackground={
              !showAvailability ? "neutral-weak" : available ? "success-strong" : "danger-strong"
            }
          >
            {availability}
          </Text>
        </Column>
        <Checkbox id="terms" name="terms" label="I agree to the terms of service." required />
        {state?.error ? <Feedback tone="danger" description={state.error} /> : null}
        <Button type="submit" variant="primary" size="l" fillWidth loading={pending}>
          Create account
        </Button>
      </Column>
    </form>
  );
}
