"use client";

import { Select } from "@once-ui-system/core";
import { useRouter } from "next/navigation";

import type { DashboardLocation } from "../types";
import { dashboardHref } from "../view";

const ALL = "all";

type Props = {
  day: string;
  locations: DashboardLocation[];
  value: string | null;
};

export function LocationFilter({ day, locations, value }: Props) {
  const router = useRouter();

  return (
    <Select
      id="dashboard-location"
      label="Location"
      value={value ?? ALL}
      options={[
        { value: ALL, label: "All locations" },
        ...locations.map((location) => ({ value: location.id, label: location.name })),
      ]}
      onValueChange={(next) => {
        const id = Array.isArray(next) ? next[0] : next;
        router.push(dashboardHref(day, !id || id === ALL ? null : id));
      }}
    />
  );
}
