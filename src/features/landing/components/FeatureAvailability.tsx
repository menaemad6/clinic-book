import Image from "next/image";
import { Button, Heading, Icon, Text } from "@once-ui-system/core";

import { SectionHeader } from "./SectionHeader";
import styles from "./FeatureAvailability.module.css";

export type FeatureAvailabilityProps = {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  featureTitle?: string;
  featureBody?: string;
  ctaHref?: string;
  ctaLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
};

export function FeatureAvailability({
  id = "features",
  eyebrow = "REAL AVAILABILITY",
  title = "The easiest booking page your clinic will ever use",
  description = "Patients see real free times. You see a day that stays in order.",
  featureTitle = "Availability that respects your day",
  featureBody = "Slots come from your working hours, each visit's length, a five-minute buffer, time off and the bookings already on the calendar. A time is free only when it really is, so two patients never take the same slot.",
  ctaHref = "/s/dr-ahmed",
  ctaLabel = "Preview a clinic page",
  imageSrc = "/landing/feature-availability.webp",
  imageAlt = "Example Klinic booking screen with a weekly calendar of appointments and open time slots",
}: FeatureAvailabilityProps) {
  return (
    <section className={`cb-section ${styles.section}`} id={id}>
      <div className="cb-container">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} />

        <div className={styles.panel}>
          <div className={styles.grid}>
            <div className={styles.copy}>
              <span className={styles.iconBadge} aria-hidden="true">
                <Icon name="calendar" size="s" decorative />
              </span>
              <Heading as="h3" textVariant="heading-strong-l">
                {featureTitle}
              </Heading>
              <Text textVariant="body-default-l" onBackground="neutral-weak" className="cb-prose">
                {featureBody}
              </Text>
              <Button
                className={styles.cta}
                href={ctaHref}
                variant="primary"
                size="l"
                rounded
              >
                {ctaLabel}
              </Button>
            </div>

            <div className={styles.visual}>
              <Image
                src={imageSrc}
                alt={imageAlt}
                width={1400}
                height={1400}
                className={styles.image}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
