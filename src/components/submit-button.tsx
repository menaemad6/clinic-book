"use client";

import { Button } from "@once-ui-system/core";
import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "tertiary" | "ghost";
  disabled?: boolean;
  className?: string;
  fillWidth?: boolean;
};

/** A submit button that shows a pending state without changing the page. */
export function SubmitButton({
  children,
  variant,
  disabled,
  className,
  fillWidth,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      disabled={disabled}
      loading={pending}
      className={className}
      fillWidth={fillWidth}
    >
      {children}
    </Button>
  );
}
