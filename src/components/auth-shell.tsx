import { Heading, Logo, Text } from "@once-ui-system/core";

import { APP_MONOGRAM, APP_NAME } from "@/lib/brand";
import styles from "./auth-shell.module.css";

type AuthShellProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  note?: React.ReactNode;
  topRight?: React.ReactNode;
  size?: "auth" | "form" | "wide";
  variant?: "card" | "plain";
};

/** The shared auth chrome: ambient wash, top-left brand, centered card. */
export function AuthShell({
  title,
  description,
  children,
  footer,
  note,
  topRight,
  size = "auth",
  variant = "card",
}: AuthShellProps) {
  return (
    <div className={styles.page}>
      <div className={styles.ambient} aria-hidden="true" />

      <div className={styles.brand}>
        <Logo text={APP_NAME} monogram={APP_MONOGRAM} tone="brand" href="/" size="m" />
      </div>

      {topRight ? <div className={styles.topRight}>{topRight}</div> : null}

      <main className={`${styles.main} ${size === "wide" ? styles.mainWide : ""}`}>
        <div
          className={`${styles.card} ${size === "form" ? styles.form : ""} ${
            size === "wide" ? styles.wide : ""
          } ${variant === "plain" ? styles.plain : ""}`}
        >
          <header className={styles.header}>
            <Heading as="h1" textVariant="display-strong-xs" className={styles.title}>
              {title}
            </Heading>
            {description ? (
              <Text textVariant="body-default-m" onBackground="neutral-weak" className={styles.description}>
                {description}
              </Text>
            ) : null}
          </header>

          <div className={styles.body}>{children}</div>
        </div>

        {footer ? <div className={styles.footer}>{footer}</div> : null}
        {note ? <div className={styles.note}>{note}</div> : null}
        <div className={styles.footer}><a href="/privacy">Privacy policy</a></div>
      </main>
    </div>
  );
}
