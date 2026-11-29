import { Button, Column, Heading, Row, Tag, Text } from "@once-ui-system/core";

export const metadata = {
  title: "ClinicBook — Appointments without the phone tag",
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

const features = [
  {
    title: "Your own booking page",
    copy: "Your name, locations, hours and contact details on one clean page.",
  },
  {
    title: "Real availability",
    copy: "Slots respect your hours, service length, buffer, time off and existing bookings.",
  },
  {
    title: "A calm dashboard",
    copy: "See the day, add walk-ins and block time without a paper diary.",
  },
  {
    title: "Confirmation and reminders",
    copy: "Patients get a confirmation and one reminder with the right branch address.",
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
    answer: "No. ClinicBook stores booking details only: name, phone, age, service and time.",
  },
];

export default function Home() {
  return (
    <main>
      <header className="cb-landing-header">
        <Row className="cb-container cb-landing-nav" vertical="center" horizontal="between">
          <Row gap="8" vertical="center">
            <span className="cb-landing-mark" aria-hidden="true" />
            <Text variant="label-strong-m">ClinicBook</Text>
          </Row>
          <Row gap="16" vertical="center" className="cb-landing-links">
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
            <a href="#faq">FAQ</a>
            <a href="/login">Log in</a>
            <Button href="/signup" variant="primary" size="s">
              Create your page
            </Button>
          </Row>
        </Row>
      </header>

      <section className="cb-section cb-ambient">
        <div className="cb-container cb-landing-hero">
          <Column gap="24">
            <Tag label="For private clinics in Egypt" variant="gradient" />
            <Heading as="h1" variant="display-strong-s">
              Appointments, without the phone tag.
            </Heading>
            <Text variant="body-default-l" onBackground="neutral-weak" className="cb-prose">
              Give your clinic a real booking page. Patients see free times, choose one and get a
              confirmation. You see the day in one calm dashboard.
            </Text>
            <Row gap="12" wrap>
              <Button href="/signup" variant="primary">
                Create your page
              </Button>
              <Button href="/s/dr-ahmed" variant="secondary">
                Preview a clinic page
              </Button>
            </Row>
            <Text variant="body-default-s" onBackground="neutral-weak">
              No pricing page. No fake reviews. English only in Phase 1.
            </Text>
          </Column>

          <div className="cb-card cb-landing-preview" aria-label="Example clinic page preview">
            <Row horizontal="between" vertical="center">
              <Text className="cb-eyebrow">EXAMPLE PAGE</Text>
              <span className="cb-status cb-status-success">Confirmed</span>
            </Row>
            <Heading as="h2" variant="heading-strong-l">
              Dr. Ahmed Hassan
            </Heading>
            <Text onBackground="neutral-weak">Cardiology · Downtown Clinic, Cairo</Text>
            <div className="cb-divider" />
            <Text variant="label-strong-s">Monday, 9:00–17:00</Text>
            <div className="cb-landing-slots">
              {["09:00", "09:35", "10:10", "10:45"].map((time) => (
                <span key={time} className="cb-slot">
                  {time}
                </span>
              ))}
            </div>
            <Button href="/s/dr-ahmed" variant="secondary" size="s">
              Open example page
            </Button>
          </div>
        </div>
      </section>

      <section className="cb-section" id="how-it-works">
        <div className="cb-container">
          <Column gap="8">
            <Text className="cb-eyebrow">HOW IT WORKS</Text>
            <Heading as="h2" variant="heading-strong-l">
              From signup to a live page in one sitting.
            </Heading>
          </Column>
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

      <section className="cb-section" id="features">
        <div className="cb-container">
          <Column gap="8">
            <Text className="cb-eyebrow">FEATURES</Text>
            <Heading as="h2" variant="heading-strong-l">
              Everything the front desk needs. Nothing it does not.
            </Heading>
          </Column>
          <div className="cb-landing-features">
            {features.map((feature) => (
              <div className="cb-card cb-landing-feature" key={feature.title}>
                <span className="cb-landing-dot" aria-hidden="true" />
                <Heading as="h3" variant="heading-strong-s">
                  {feature.title}
                </Heading>
                <Text onBackground="neutral-weak">{feature.copy}</Text>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cb-section" id="faq">
        <div className="cb-container cb-landing-faq">
          <Column gap="8">
            <Text className="cb-eyebrow">FAQ</Text>
            <Heading as="h2" variant="heading-strong-l">
              Questions patients and clinics ask.
            </Heading>
          </Column>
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
          <div>
            <Text className="cb-eyebrow">READY WHEN YOU ARE</Text>
            <Heading as="h2" variant="heading-strong-l">
              Give your patients a link, not a busy signal.
            </Heading>
          </div>
          <Button href="/signup" variant="primary">
            Create your page
          </Button>
        </div>
      </section>

      <footer className="cb-landing-footer">
        <Row className="cb-container cb-landing-footer-inner" horizontal="between" wrap gap="16">
          <Text onBackground="neutral-weak">ClinicBook · Phase 1 · English only</Text>
          <Row gap="16">
            <a href="/signup">Create a page</a>
            <a href="/login">Log in</a>
            <a href="#faq">FAQ</a>
          </Row>
        </Row>
      </footer>
    </main>
  );
}
