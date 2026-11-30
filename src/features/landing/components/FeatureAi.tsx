import Image from "next/image";
import { Button, Icon } from "@once-ui-system/core";

import { SectionHeader } from "./SectionHeader";
import styles from "./FeatureAi.module.css";

const DEFAULT_POINTS = [
  "Suggests the right doctor",
  "Matches the visit type",
  "Reads the urgency",
  "Explains the reason",
  "Links to a real free slot",
];

export type FeatureAiProps = {
  id?: string;
  title?: string;
  description?: string;
  points?: string[];
  ctaHref?: string;
  ctaLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
};

export function FeatureAi({
  id = "ai",
  title = "Klinic AI",
  description = "Describe what is wrong in plain words. Klinic suggests the right doctor, the right visit and how soon to come in, then takes the patient straight to a real free slot.",
  points = DEFAULT_POINTS,
  ctaHref = "/s/dr-ahmed",
  ctaLabel = "Try it on a clinic page",
  imageSrc = "/landing/feature-ai.webp",
  imageAlt = "Example Klinic AI assistant suggesting a doctor and visit type from a patient's description",
}: FeatureAiProps) {
  return (
    <section
      className={`cb-section ${styles.section}`}
      id={id}
      aria-labelledby={`${id}-title`}
    >
      <div className={`cb-container ${styles.panel}`}>
        <div className={styles.grid}>
          <div className={styles.visual}>
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={1400}
              height={1400}
              className={styles.image}
            />
          </div>

          <div className={styles.copy}>
            <SectionHeader
              id={`${id}-title`}
              eyebrow="SYMPTOM TO SLOT"
              title={title}
              description={description}
              align="start"
              tone="onSolid"
            />

            <ul className={styles.list}>
              {points.map((point) => (
                <li className={styles.item} key={point}>
                  <Icon name="check" size="s" className={styles.check} decorative />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <Button className={styles.cta} href={ctaHref} size="l" rounded>
              {ctaLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
