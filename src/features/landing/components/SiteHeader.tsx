import { Button } from "@once-ui-system/core";

import { AccountMenu } from "@/components/account-menu";
import { getSessionProfile } from "@/features/auth/session";
import { APP_NAME } from "@/lib/brand";
import { KlinicLogo } from "./KlinicLogo";
import styles from "./SiteHeader.module.css";

type NavLink = { label: string; href: string };

export type SiteHeaderProps = {
  brand?: string;
  links?: NavLink[];
  loginHref?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

const DEFAULT_LINKS: NavLink[] = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "FAQ", href: "#faq" },
];

export async function SiteHeader({
  brand = APP_NAME,
  links = DEFAULT_LINKS,
  loginHref = "/login",
  primaryHref = "/signup",
  primaryLabel = "Create your page",
  secondaryHref = "/s/dr-ahmed",
  secondaryLabel = "Preview a page",
}: SiteHeaderProps) {
  const profile = await getSessionProfile();

  return (
    <header className={styles.header}>
      <nav aria-label="Primary" className={`cb-container ${styles.nav}`}>
        <KlinicLogo label={brand} />

        <div className={styles.right}>
          <ul className={styles.menu}>
            {links.map((link) => (
              <li key={link.href}>
                <a className={styles.menuItem} href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          {profile ? (
            <div className={styles.account}>
              <AccountMenu profile={profile} />
            </div>
          ) : (
            <>
              <a className={styles.signIn} href={loginHref}>
                Log in
              </a>

              <Button
                className={styles.primary}
                href={primaryHref}
                variant="primary"
                size="l"
                rounded
              >
                {primaryLabel}
              </Button>

              <Button
                className={styles.secondary}
                href={secondaryHref}
                variant="secondary"
                size="l"
                rounded
              >
                {secondaryLabel}
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
