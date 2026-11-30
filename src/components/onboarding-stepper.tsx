import { Icon, Text } from "@once-ui-system/core";
import Link from "next/link";

type Step = {
  id: string;
  label: string;
};

type OnboardingStepperProps = {
  steps: readonly Step[];
  active: string;
  completed: Record<string, boolean>;
};

export function OnboardingStepper({ steps, active, completed }: OnboardingStepperProps) {
  const completedCount = steps.filter((step) => completed[step.id]).length;
  const percent = Math.round((completedCount / steps.length) * 100);

  return (
    <nav className="cb-stepper" aria-label="Setup progress">
      <div className="cb-stepper-top">
        <Text className="cb-eyebrow">Setup</Text>
        <Text textVariant="body-default-s" onBackground="neutral-weak">
          {completedCount} of {steps.length} complete
        </Text>
      </div>

      <div
        className="cb-stepper-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={`${percent}% complete`}
      >
        <span style={{ width: `${percent}%` }} />
      </div>

      <ol className="cb-stepper-list">
        {steps.map((step, index) => {
          const isActive = step.id === active;
          const isDone = completed[step.id];

          return (
            <li
              key={step.id}
              className={`cb-stepper-item${isActive ? " is-active" : ""}${
                isDone ? " is-done" : ""
              }`}
            >
              <Link
                href={`/onboarding?step=${step.id}`}
                className="cb-stepper-link"
                aria-current={isActive ? "step" : undefined}
              >
                <span className="cb-stepper-index" aria-hidden="true">
                  {isDone ? <Icon name="check" size="xs" decorative /> : index + 1}
                </span>
                <span className="cb-stepper-label">{step.label}</span>
              </Link>
              {index < steps.length - 1 ? (
                <span className="cb-stepper-line" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
