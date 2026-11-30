import Image from "next/image";
import { Icon, Text } from "@once-ui-system/core";

import { SectionHeader } from "./SectionHeader";
import styles from "./FeatureDayView.module.css";

export type FeatureDayViewProps = {
  id?: string;
  title?: string;
  body?: string;
  linkLabel?: string;
  linkHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
};

export function FeatureDayView({
  id = "day-view",
  title = "Your day, in order.",
  body = "Every booking lands on one calm day view. Confirmed, waiting and cancelled each read at a glance. Add a walk-in, block a slot or cancel without leaving the page. No double bookings, no phone tag.",
  linkLabel = "Create your page",
  linkHref = "/signup",
  imageSrc = "/landing/feature-day-view.webp",
  imageAlt = "The Klinic dashboard day view with a time rail, booking rows and status labels, and a Today summary card behind it",
  imageWidth = 2048,
  imageHeight = 2048,
}: FeatureDayViewProps) {
  const titleId = `${id}-title`;

  return (
    <section
      className={`cb-section ${styles["clone-feature-day-view"]}`}
      id={id}
      aria-labelledby={titleId}
    >
      <div className="cb-container">
        <div className={styles["clone-feature-day-view__grid"]}>
          <div className={styles["clone-feature-day-view__copy"]}>
            <SectionHeader
              id={titleId}
              eyebrow="THE DASHBOARD"
              title={title}
              align="start"
            />
            <Text
              variant="body-default-l"
              onBackground="neutral-weak"
              className="cb-prose"
            >
              {body}
            </Text>
            <a
              className={`cb-focus ${styles["clone-feature-day-view__link"]}`}
              href={linkHref}
            >
              {linkLabel}
              <span
                className={styles["clone-feature-day-view__linkIcon"]}
                aria-hidden="true"
              >
                <Icon name="arrowRight" size="s" decorative />
              </span>
            </a>
          </div>

          <div className={styles["clone-feature-day-view__media"]}>
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={imageWidth}
              height={imageHeight}
              sizes="(max-width: 900px) 100vw, 640px"
              className={styles["clone-feature-day-view__image"]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
