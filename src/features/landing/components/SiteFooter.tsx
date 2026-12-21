import { Heading, Icon, Row, Text } from "@once-ui-system/core";

import { APP_NAME } from "@/lib/brand";
import { KlinicLogo } from "./KlinicLogo";
import styles from "./SiteFooter.module.css";

type FooterLink = { label: string; href: string };
type FooterGroup = { title: string; links: FooterLink[] };

export type SiteFooterProps = {
  groups?: FooterGroup[];
  note?: string;
  locale?: string;
  legal?: FooterLink[];
};

const DEFAULT_GROUPS: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Features", href: "#features" },
      { label: "Day view", href: "#day-view" },
      { label: "AI suggestions", href: "#ai" },
      { label: "Use cases", href: "#use-cases" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Create your page", href: "/signup" },
      { label: "Preview a clinic page", href: "/s/dr-ahmed" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "For your clinic",
    links: [
      { label: "Dashboard", href: "/dashboard" },
      { label: "Settings", href: "/dashboard/settings" },
      { label: "Team", href: "/dashboard/settings/team" },
    ],
  },
  {
    title: "Patients",
    links: [
      { label: "Book an appointment", href: "/s/dr-ahmed" },
      { label: "My bookings", href: "/bookings" },
      { label: "FAQ", href: "#faq" },
    ],
  },
];

const DEFAULT_LEGAL: FooterLink[] = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Create a page", href: "/signup" },
  { label: "Log in", href: "/login" },
  { label: "FAQ", href: "#faq" },
];

export function SiteFooter({
  groups = DEFAULT_GROUPS,
  note = `${APP_NAME} · Phase 1 · English only`,
  locale = "English",
  legal = DEFAULT_LEGAL,
}: SiteFooterProps) {
  return (
    <footer className={styles.footer}>
      <div className="cb-container">
        <nav className={styles.columns} aria-label="Footer">
          {groups.map((group) => (
            <div className={styles.column} key={group.title}>
              <Heading as="h4" textVariant="label-strong-s" className={styles.columnTitle}>
                {group.title}
              </Heading>
              <ul className={styles.list}>
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.href}-${link.label}`}>
                    <a className={`${styles.link} cb-focus`} href={link.href}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className={styles.bottom}>
          <div className={styles.brand}>
            <KlinicLogo />
            <Text textVariant="body-default-s" className={styles.note}>
              {note}
            </Text>
          </div>

          <Row className={styles.meta} vertical="center" wrap gap="16">
            <span className={styles.locale}>
              <Icon name="language" size="xs" decorative />
              {locale}
            </span>
            {legal.map((link) => (
              <a
                key={`legal-${link.href}-${link.label}`}
                className={`${styles.link} cb-focus`}
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </Row>
        </div>
      </div>
    </footer>
  );
}
