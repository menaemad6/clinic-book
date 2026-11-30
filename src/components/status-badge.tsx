import { Icon } from "@once-ui-system/core";

import type { IconName } from "@once-ui-system/core";

export type StatusKey =
  | "confirmed"
  | "pending"
  | "waiting"
  | "cancelled"
  | "completed"
  | "blocked"
  | "emergency";

const STATUS: Record<StatusKey, { label: string; tone: string; icon: IconName }> = {
  confirmed: { label: "Confirmed", tone: "success", icon: "checkCircle" },
  pending: { label: "Pending", tone: "warning", icon: "time" },
  waiting: { label: "Waiting", tone: "info", icon: "time" },
  cancelled: { label: "Cancelled", tone: "danger", icon: "close" },
  completed: { label: "Completed", tone: "neutral", icon: "check" },
  blocked: { label: "Blocked", tone: "neutral", icon: "ban" },
  emergency: { label: "Emergency", tone: "danger", icon: "warning" },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS[status as StatusKey] ?? {
    label: status,
    tone: "neutral",
    icon: "info" as IconName,
  };

  return (
    <span className={`cb-status cb-status-${entry.tone}`}>
      <Icon name={entry.icon} size="xs" decorative />
      {entry.label}
    </span>
  );
}
