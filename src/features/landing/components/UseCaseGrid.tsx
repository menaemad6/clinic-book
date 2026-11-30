import Image from "next/image";
import { Button, Column, Grid, Heading, Text } from "@once-ui-system/core";

import { SectionHeader } from "./SectionHeader";
import styles from "./UseCaseGrid.module.css";

type UseCase = {
  title: string;
  copy: string;
  image: string;
  alt: string;
};

const USE_CASES: UseCase[] = [
  {
    title: "Solo doctors",
    copy: "Put your own booking page online and stop taking every appointment by phone.",
    image: "/landing/use-cases/public-booking-page.webp",
    alt: "A clinic booking page with a doctor profile, time slots and a book appointment button.",
  },
  {
    title: "Multi-location clinics",
    copy: "Each branch keeps its own hours and address; every booking records the location the patient chose.",
    image: "/landing/use-cases/availability-picker.webp",
    alt: "A date and time picker with weekday chips, time slots and a location summary.",
  },
  {
    title: "Front desk teams",
    copy: "See the day, add walk-ins and block time without a paper diary.",
    image: "/landing/use-cases/dashboard-day-view.webp",
    alt: "A clinic dashboard day view with appointment rows, status pills and an add walk-in action.",
  },
  {
    title: "Patients",
    copy: "See real free times, book in minutes, then reschedule or cancel from the link.",
    image: "/landing/use-cases/confirmation-reminder.webp",
    alt: "A booking confirmation card with the patient name, appointment time, clinic address and an email reminder.",
  },
];

export function UseCaseGrid() {
  return (
    <section className="cb-section" id="use-cases" aria-labelledby="use-cases-heading">
      <div className="cb-container">
        <SectionHeader
          id="use-cases-heading"
          eyebrow="BUILT FOR YOUR CLINIC"
          title="One booking link for every kind of clinic."
          description="A solo practice, a multi-branch clinic or a busy front desk — everyone works from the same real times."
        />

        <Grid columns={2} s={{ columns: 1 }} gap="32" className={styles.grid}>
          {USE_CASES.map((useCase) => (
            <Column key={useCase.title} className={`cb-card ${styles.card}`} gap="20">
              <div className={styles.media}>
                <Image
                  src={useCase.image}
                  alt={useCase.alt}
                  width={1200}
                  height={800}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className={styles.image}
                />
              </div>
              <Column gap="8">
                <Heading as="h3" textVariant="heading-strong-l">
                  {useCase.title}
                </Heading>
                <Text textVariant="body-default-m" onBackground="neutral-weak">
                  {useCase.copy}
                </Text>
              </Column>
            </Column>
          ))}
        </Grid>

        <Column horizontal="center" className={styles.cta}>
          <Button href="#how-it-works" variant="secondary" size="m">
            See how it works
          </Button>
        </Column>
      </div>
    </section>
  );
}
