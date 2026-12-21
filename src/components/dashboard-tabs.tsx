"use client";

import { Icon } from "@once-ui-system/core";
import type { IconName } from "@once-ui-system/core";
import Link from "next/link";
import { usePathname } from "next/navigation";

type TabItem = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  manageOnly?: boolean;
};

const ITEMS: TabItem[] = [
  {
    href: "/dashboard",
    label: "Day",
    description: "Calendar, walk-ins and blocks",
    icon: "calendar",
  },
  {
    href: "/dashboard/analytics",
    label: "Analytics",
    description: "Numbers and CSV export",
    icon: "barChart",
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    description: "Profile, hours and locations",
    icon: "settings",
    manageOnly: true,
  },
  {
    href: "/dashboard/settings/team",
    label: "Team",
    description: "Doctors and staff",
    icon: "people",
    manageOnly: true,
  },
];

export function DashboardTabs({ canManage }: { canManage: boolean }) {
  const pathname = usePathname();
  const items = ITEMS.filter((item) => !item.manageOnly || canManage);

  return (
    <nav className="cb-dashboard-tabs" aria-label="Dashboard tabs">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`cb-dashboard-tab${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="cb-dashboard-tab-icon" aria-hidden="true">
              <Icon name={item.icon} size="s" decorative />
            </span>
            <span className="cb-dashboard-tab-copy">
              <span className="cb-dashboard-tab-label">{item.label}</span>
              <span className="cb-dashboard-tab-desc">{item.description}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
