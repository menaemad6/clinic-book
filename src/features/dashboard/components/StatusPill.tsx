import { StatusBadge } from "@/components/status-badge";

import type { BookingStatus } from "@/features/booking/core/types";

export function StatusPill({ status }: { status: BookingStatus }) {
  return <StatusBadge status={status} />;
}
