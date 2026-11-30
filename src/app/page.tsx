import { Button, Column, Heading, Text } from "@once-ui-system/core";

import { APP_NAME } from "@/lib/brand";
import { getSessionProfile } from "@/features/auth/session";
import { heroActionsFor } from "@/features/landing/hero-actions";
import { LandingHero } from "@/features/landing/components/LandingHero";
import { SectionHeader } from "@/features/landing/components/SectionHeader";
import { LandingProof } from "@/features/landing/components/LandingProof";
import { UseCaseGrid } from "@/features/landing/components/UseCaseGrid";
import { SiteFooter } from "@/features/landing/components/SiteFooter";
import { SiteHeader } from "@/features/landing/components/SiteHeader";
import { FeatureAvailability } from "@/features/landing/components/FeatureAvailability";
import { FeatureAi } from "@/features/landing/components/FeatureAi";
import { FeatureDayView } from "@/features/landing/components/FeatureDayView";
import { FeatureWorkflow } from "@/features/landing/components/FeatureWorkflow";

export const metadata = {
  title: `${APP_NAME} — Appointments without the phone tag`,
  description:
    "Give your clinic a booking page, real availability and a calm dashboard. No phone tag, no double bookings.",
};

const steps = [
  {
    number: "01",
    title: "Create your page",
    copy: "Pick your clinic name and subdomain. It takes a minute.",
  },
  {
    number: "02",
    title: "Set your hours",
    copy: "Add your locations, visit type, working hours and time off.",
  },
  {
    number: "03",
    title: "Share your link",
    copy: "Patients book a real free slot. You see it on the dashboard.",
  },
];

const faqs = [
  {
    question: "Do patients need an account?",
    answer: "No. They book as a guest with their name, phone and age.",
  },
  {
    question: "Can I have more than one location?",
    answer: "Yes. Every booking records the location the patient chose.",
  },
  {
    question: "What happens if two people pick the same slot?",
    answer: "Only one booking succeeds. The other patient sees a clear message and fresh slots.",
  },
  {
    question: "Is patient medical information stored?",
    answer: `No. ${APP_NAME} stores booking details only: name, phone, age, service and time.`,
  },
];

export default async function Home() {
  const profile = await getSessionProfile();

  return (
    <main>
      <SiteHeader />

      <LandingHero {...heroActionsFor(profile)} />

      <UseCaseGrid />

      <section className="cb-section" id="how-it-works">
        <div className="cb-container">
          <SectionHeader
            eyebrow="HOW IT WORKS"
            title="From signup to a live page in one sitting."
            description="Three steps, no setup call and no developer."
          />
          <div className="cb-landing-steps">
            {steps.map((step) => (
              <div className="cb-card cb-landing-step" key={step.number}>
                <span className="cb-serif cb-landing-step-number">{step.number}</span>
                <Heading as="h3" variant="heading-strong-s">
                  {step.title}
                </Heading>
                <Text onBackground="neutral-weak">{step.copy}</Text>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeatureAvailability />

      <FeatureDayView />

      <FeatureAi />

      <FeatureWorkflow />

      <LandingProof />

      <section className="cb-section" id="faq">
        <div className="cb-container cb-landing-faq">
          <SectionHeader
            eyebrow="FAQ"
            title="Questions patients and clinics ask."
            description="What to expect before you create a page."
            align="start"
          />
          <div className="cb-landing-faq-list">
            {faqs.map((faq) => (
              <details className="cb-card cb-landing-question" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cb-section">
        <div className="cb-container cb-landing-cta">
          <Column gap="8">
            <Text className="cb-eyebrow">READY WHEN YOU ARE</Text>
            <Heading as="h2" variant="display-strong-s">
              Give your patients a link, not a busy signal.
            </Heading>
            <Text variant="body-default-l" onBackground="neutral-weak">
              It takes a minute to create your page, and you can preview it before you share it.
            </Text>
          </Column>
          <Button href="/signup" variant="primary">
            Create your page
          </Button>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
