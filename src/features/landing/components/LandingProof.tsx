"use client";

import { useState } from "react";
import { Icon, Text } from "@once-ui-system/core";

import type { IconName } from "@once-ui-system/core";

import { SectionHeader } from "./SectionHeader";
import styles from "./LandingProof.module.css";

type ProofItem = {
  tag: string;
  quote: string;
  title: string;
  detail: string;
  icon: IconName;
};

const PROOF: ProofItem[] = [
  {
    tag: "Booking",
    quote: "Two patients pick the same slot. Only one booking goes through.",
    title: "One patient per slot",
    detail: "The second patient sees a clear message and fresh times.",
    icon: "checkCircle",
  },
  {
    tag: "Availability",
    quote: "A time only appears if the hours, the visit length and the buffer allow it.",
    title: "Real free times",
    detail: "Time off and existing bookings are respected before a slot shows.",
    icon: "calendar",
  },
  {
    tag: "Reminders",
    quote: "The reminder carries the branch address and a link to confirm or cancel.",
    title: "One clear reminder",
    detail: "Sent 24 hours before the appointment, to the patient's email.",
    icon: "mail",
  },
  {
    tag: "Front desk",
    quote: "A walk-in lands on today's calendar in seconds, without a paper diary.",
    title: "A calm day view",
    detail: "Walk-ins, cancellations and blocked time in one place.",
    icon: "time",
  },
];

export function LandingProof({ items = PROOF }: { items?: ProofItem[] }) {
  const [index, setIndex] = useState(0);

  const previous = () => setIndex((current) => (current - 1 + items.length) % items.length);
  const next = () => setIndex((current) => (current + 1) % items.length);

  return (
    <section
      className={`cb-section ${styles["clone-landing-proof"]}`}
      aria-labelledby="proof-heading"
      aria-roledescription="carousel"
    >
      <div className="cb-container">
        <SectionHeader
          id="proof-heading"
          eyebrow="WHAT YOU CAN COUNT ON"
          title="The promises behind a calmer day."
          description="Every booking, slot and reminder follows the same few rules."
        />
        <div className={styles["clone-landing-proof-frame"]}>
          <div className={styles["clone-landing-proof-viewport"]}>
            <div
              className={styles["clone-landing-proof-track"]}
              style={{ transform: `translateX(calc(${-index * 100}% - ${index * 24}px))` }}
            >
              {items.map((item, slideIndex) => (
                <figure
                  key={item.title}
                  className={styles["clone-landing-proof-slide"]}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${slideIndex + 1} of ${items.length}`}
                  aria-hidden={index !== slideIndex}
                >
                  <div className={styles["clone-landing-proof-card"]}>
                    <span className={styles["clone-landing-proof-tag"]}>{item.tag}</span>
                    <blockquote className={styles["clone-landing-proof-quote"]}>
                      <Text as="p" variant="heading-strong-xl">
                        {item.quote}
                      </Text>
                    </blockquote>
                    <figcaption className={styles["clone-landing-proof-attribution"]}>
                      <span className={styles["clone-landing-proof-avatar"]} aria-hidden="true">
                        <Icon name={item.icon} size="l" />
                      </span>
                      <span className={styles["clone-landing-proof-person"]}>
                        <Text as="span" variant="label-strong-m" className={styles["clone-landing-proof-name"]}>
                          {item.title}
                        </Text>
                        <Text
                          as="span"
                          variant="body-default-s"
                          className={styles["clone-landing-proof-detail"]}
                        >
                          {item.detail}
                        </Text>
                      </span>
                    </figcaption>
                  </div>
                </figure>
              ))}
            </div>
          </div>

          <div className={styles["clone-landing-proof-controls"]}>
            <button
              type="button"
              className={`${styles["clone-landing-proof-button"]} ${styles["clone-landing-proof-prev"]}`}
              aria-label="Previous commitment"
              onClick={previous}
            >
              <Icon name="chevronLeft" size="s" decorative />
            </button>
            <button
              type="button"
              className={`${styles["clone-landing-proof-button"]} ${styles["clone-landing-proof-next"]}`}
              aria-label="Next commitment"
              onClick={next}
            >
              <Icon name="chevronRight" size="s" decorative />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
