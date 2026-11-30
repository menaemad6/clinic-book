import Image from "next/image";
import { Heading, Icon, Text } from "@once-ui-system/core";

import { SectionHeader } from "./SectionHeader";
import styles from "./FeatureWorkflow.module.css";

type FeatureRow = {
  icon: "link" | "bell";
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  imageSrc: string;
  imageAlt: string;
  reverse?: boolean;
};

export type FeatureWorkflowProps = {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  rows?: FeatureRow[];
};

const DEFAULT_ROWS: FeatureRow[] = [
  {
    icon: "link",
    title: "One link, everywhere you already are",
    body: "Put your booking page on your website, your Instagram bio or a WhatsApp reply. Patients see the same real times wherever they tap, and every booking lands on your dashboard.",
    ctaLabel: "Preview a clinic page",
    ctaHref: "/s/dr-ahmed",
    imageSrc: "/landing/feature-share.webp",
    imageAlt:
      "A share card with a copy-link action and a clinic booking page showing free time slots behind it",
    reverse: true,
  },
  {
    icon: "bell",
    title: "A confirmation now, a reminder before",
    body: "Every booking gets a confirmation with the branch address. One reminder goes out 24 hours before, with a link to reschedule or cancel — so fewer patients forget and the front desk stays quiet.",
    ctaLabel: "Create your page",
    ctaHref: "/signup",
    imageSrc: "/landing/feature-reminders.webp",
    imageAlt:
      "A booking confirmation card with the clinic address and reschedule and cancel actions, with a reminder card behind it",
  },
];

export function FeatureWorkflow({
  id = "workflow",
  eyebrow = "BEYOND THE BOOKING",
  title = "So much more than a booking link.",
  description = "The link is only the start. Klinic carries the booking through to a confirmation, a reminder and a day that stays in order.",
  rows = DEFAULT_ROWS,
}: FeatureWorkflowProps) {
  return (
    <section className={`cb-section ${styles.section}`} id={id}>
      <div className="cb-container">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} />

        <div className={styles.rows}>
          {rows.map((row) => (
            <article
              key={row.title}
              className={`${styles.panel} ${row.reverse ? styles.reverse : ""}`}
            >
              <div className={styles.grid}>
                <div className={styles.copy}>
                  <span className={styles.iconBadge} aria-hidden="true">
                    <Icon name={row.icon} size="s" decorative />
                  </span>
                  <Heading as="h3" textVariant="heading-strong-l">
                    {row.title}
                  </Heading>
                  <Text
                    textVariant="body-default-l"
                    onBackground="neutral-weak"
                    className="cb-prose"
                  >
                    {row.body}
                  </Text>
                  <a className={`${styles.cta} cb-focus`} href={row.ctaHref}>
                    {row.ctaLabel}
                    <Icon
                      name="arrowUpRight"
                      size="xs"
                      onBackground="brand-medium"
                      decorative
                    />
                  </a>
                </div>

                <div className={styles.visual}>
                  <Image
                    src={row.imageSrc}
                    alt={row.imageAlt}
                    width={1024}
                    height={1024}
                    className={styles.image}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
