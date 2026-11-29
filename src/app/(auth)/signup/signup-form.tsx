"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { Button, Column, Input, Text } from "@once-ui-system/core";
import { checkSlug, registerDoctor } from "./actions";

export function SignupForm({ domain }: { domain: string }) {
  const [state, action, pending] = useActionState(registerDoctor, null);
  const [slug, setSlug] = useState("");
  const [availability, setAvailability] = useState("");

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
          required
        />
        <Input id="email" name="email" label="Email" type="email" autoComplete="email" required />
        <Input
          id="password"
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <label>
          Account type{" "}
          <select name="type" defaultValue="doctor">
            <option value="doctor">Doctor</option>
            <option value="clinic">Clinic</option>
          </select>
        </label>
        <Input
          id="practice"
          name="practice"
          label="Practice name"
          minLength={2}
          maxLength={80}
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
          required
        />
        <Text id="slug-preview">
          {slug || "your-slug"}.{domain}
        </Text>
        <Text id="slug-status" aria-live="polite">
          {availability}
        </Text>
        <label>
          <input type="checkbox" name="terms" required /> I agree to the terms of service.
        </label>
        {state?.error && <Text role="alert">{state.error}</Text>}
        <Button type="submit" variant="primary" loading={pending}>
          Create account
        </Button>
      </Column>
    </form>
  );
}
