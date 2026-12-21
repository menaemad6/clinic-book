import { Button, Column, Heading, Text } from "@once-ui-system/core";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { DashboardTabs } from "@/components/dashboard-tabs";
import { DashboardFrameSkeleton } from "@/features/dashboard/components/DashboardSkeletons";
import { getViewer } from "@/features/dashboard/queries";
import { SiteFooter } from "@/features/landing/components/SiteFooter";
import { SiteHeader } from "@/features/landing/components/SiteHeader";

export const dynamic = "force-dynamic";

const FOOTER_GROUPS = [
  {
    title: "Clinic",
    links: [
      { label: "Day view", href: "/dashboard" },
      { label: "Analytics", href: "/dashboard/analytics" },
      { label: "Settings", href: "/dashboard/settings" },
      { label: "Team", href: "/dashboard/settings/team" },
    ],
  },
  {
    title: "Patients",
    links: [
      { label: "My bookings", href: "/bookings" },
      { label: "Public site", href: "/" },
      { label: "Preview clinic page", href: "/s/dr-ahmed" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create a page", href: "/signup" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
];

const FOOTER_LEGAL = [
  { label: "Public site", href: "/" },
  { label: "My bookings", href: "/bookings" },
  { label: "Privacy policy", href: "/privacy" },
];

function NoTenantCard() {
  return (
    <Column className="cb-card" padding="24" gap="12">
      <Heading as="h1" textVariant="heading-strong-l">
        No clinic yet
      </Heading>
      <Text textVariant="body-default-m" onBackground="neutral-weak">
        Your account is not linked to a clinic. Finish onboarding or ask your clinic manager to add
        you.
      </Text>
      <Button href="/onboarding" variant="secondary" size="s" style={{ alignSelf: "flex-start" }}>
        Finish setup
      </Button>
    </Column>
  );
}

async function DashboardGate({ children }: { children: React.ReactNode }) {
  const result = await getViewer();

  if (result.kind === "signed-out") redirect("/login");

  if (result.kind === "no-tenant") return <NoTenantCard />;

  const canManage = result.viewer.role === "owner" || result.viewer.role === "manager";

  return (
    <div className="cb-dashboard-shell">
      <DashboardTabs canManage={canManage} />
      <div className="cb-dashboard-content">{children}</div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Column fillWidth background="page" style={{ minHeight: "100dvh" }}>
      <SiteHeader links={[{ label: "Public site", href: "/" }]} />

      <Column as="main" flex={1} fillWidth className="cb-container" paddingY="32">
        <Suspense fallback={<DashboardFrameSkeleton />}>
          <DashboardGate>{children}</DashboardGate>
        </Suspense>
      </Column>

      <SiteFooter groups={FOOTER_GROUPS} legal={FOOTER_LEGAL} />
    </Column>
  );
}
