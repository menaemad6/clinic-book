import Image from "next/image";
import { Button, Column, Heading, Row, Text } from "@once-ui-system/core";

import GradientWaves from "./GradientWaves";
import { RotatingWord } from "./RotatingWord";
import styles from "./LandingHero.module.css";

const DEFAULT_ROTATING_WORDS = ["phone tag", "double bookings", "paper diary", "hold music"];

export type LandingHeroProps = {
  eyebrow?: string;
  headlinePrefix?: string;
  rotatingWords?: string[];
  subhead?: string;
  trustLine?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
};

export function LandingHero({
  eyebrow = "For private clinics in Egypt",
  headlinePrefix = "Appointments, without the",
  rotatingWords = DEFAULT_ROTATING_WORDS,
  subhead = "A booking page that only shows the times you can keep. Patients pick a slot, get a confirmation, and you see the whole day in one calm dashboard.",
  trustLine = "No phone calls · No double bookings · No paper diary.",
  primaryLabel = "Create your clinic page",
  primaryHref = "/signup",
  secondaryLabel = "See a live clinic page",
  secondaryHref = "/s/dr-ahmed",
  imageSrc = "/landing/hero-app.webp",
  imageAlt = "A Klinic booking page with available times and a clinic dashboard day view behind it",
  imageWidth = 2688,
  imageHeight = 1520,
}: LandingHeroProps) {
  return (
    <section className={`cb-section ${styles["clone-landing-hero"]}`} aria-labelledby="hero-title">
      <div className={styles["clone-landing-hero-background"]} aria-hidden="true">
        <GradientWaves
          horizonColor="#1B5A3E"
          waveColor="#3B7759"
          crestColor="#E6F4EC"
          backgroundColor="transparent"
          lightMode
          speed={0.28}
          amplitude={3.2}
          waveScale={0.65}
          waveRatio={0.9}
          swell={36}
          turbulence={22}
          tilt={64}
          zoom={1}
          height={5.5}
          fogDepth={15}
          relief={1}
          lightAngle={120}
          sheen={0}
          brightness={1.2}
          opacity={1}
          grain={0.06}
          quality="medium"
          intro
          mouseInteraction
          parallaxStrength={0.35}
          mouseStrength={0.5}
          swellOnClick
          dpr={1.5}
        />
      </div>

      <div className={`cb-container ${styles["clone-landing-hero-content"]}`}>
        <Column className={styles["clone-landing-hero-inner"]} gap="24">
          <header className={styles["clone-landing-hero-header"]}>
            <span className={styles["clone-landing-hero-eyebrow"]}>
              <span className={styles["clone-landing-hero-eyebrowDot"]} aria-hidden="true" />
              {eyebrow}
            </span>
            <Heading
              as="h1"
              id="hero-title"
              variant="display-strong-l"
              className={styles["clone-landing-hero-title"]}
            >
              <span className={styles["clone-landing-hero-titlePrefix"]}>{headlinePrefix}</span>{" "}
              <RotatingWord
                words={rotatingWords}
                className={styles["clone-landing-hero-rotatingWord"]}
              />
            </Heading>
            <Text
              variant="body-default-xl"
              onBackground="neutral-weak"
              className={`cb-prose ${styles["clone-landing-hero-subhead"]}`}
            >
              {subhead}
            </Text>
          </header>

          <Row
            className={styles["clone-landing-hero-actions"]}
            gap="24"
            wrap
            horizontal="center"
            vertical="center"
          >
            <Button href={primaryHref} variant="primary" size="l" rounded>
              {primaryLabel}
            </Button>
            <Button
              href={secondaryHref}
              variant="secondary"
              size="l"
              rounded
              suffixIcon="arrowUpRight"
            >
              {secondaryLabel}
            </Button>
          </Row>

          <Text
            variant="body-default-s"
            onBackground="neutral-weak"
            className={styles["clone-landing-hero-trust"]}
          >
            {trustLine}
          </Text>

          <div className={styles["clone-landing-hero-media"]}>
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={imageWidth}
              height={imageHeight}
              priority
              sizes="(max-width: 768px) 100vw, 1024px"
              className={styles["clone-landing-hero-image"]}
            />
          </div>
        </Column>
      </div>
    </section>
  );
}
