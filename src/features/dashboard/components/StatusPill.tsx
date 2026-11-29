import { Icon } from "@once-ui-system/core";

import type { BookingStatus } from "@/features/booking/core/types";

const STATUS = {
  confirmed: { label: "Confirmed", tone: "success", icon: "checkCircle" },
  cancelled: { label: "Cancelled", tone: "danger", icon: "close" },
  blocked: { label: "Blocked", tone: "neutral", icon: "ban" },
} as const;

export function StatusPill({ status }: { status: BookingStatus }) {
  const { label, tone, icon } = STATUS[status];
  return (
    <span className={`cb-status cb-status-${tone}`}>
      <Icon name={icon} size="xs" decorative />
      {label}
    </span>
  );
}
