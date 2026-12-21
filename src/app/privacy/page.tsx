import { Heading, Text } from "@once-ui-system/core";

import { SiteFooter } from "@/features/landing/components/SiteFooter";
import { SiteHeader } from "@/features/landing/components/SiteHeader";

export const metadata = { title: "Privacy policy | Klinic" };

const sections = [
  {
    title: "Information we collect",
    text: "Account information includes your name and email. Booking information includes patient name, phone, age, optional email, appointment time, service and location. Clinics provide profile, location and opening-hours content. Klinic does not collect medical records, diagnoses or prescriptions. Please do not enter medical information.",
  },
  {
    title: "How information is used",
    text: "We use this information to manage accounts and appointments, send confirmations and reminders, and provide clinic services. AI chat sends your question text to Groq to answer clinic questions. Avoid including medical details. Booking analytics use booking metadata only.",
  },
  {
    title: "Service providers",
    text: "Supabase hosts the database and authentication, Vercel hosts the application, Resend delivers appointment emails, and Groq processes AI questions. These providers may process data outside Egypt. Clinics and the platform owner should review applicable transfer requirements.",
  },
  {
    title: "Retention and your rights",
    text: "Information is kept as needed to provide bookings and accounts and meet applicable obligations. Contact your clinic or the platform owner to request access, correction or deletion of your personal information. Requests may require identity verification and may be subject to legal retention requirements.",
  },
  {
    title: "Contact",
    text: "For privacy questions, requests or suspected data breaches, contact the clinic you booked with or the Klinic platform owner.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="cb-container cb-section">
        <article className="cb-prose">
          <p className="cb-eyebrow">KLINIC · PRIVACY</p>
          <Heading as="h1" variant="display-strong-s">Privacy policy</Heading>
          <Text onBackground="neutral-weak">Last updated 21 December 2026</Text>
          {sections.map((section) => (
            <section key={section.title} className="cb-privacy-section">
              <Heading as="h2" variant="heading-strong-l">
                {section.title}
              </Heading>
              <p>{section.text}</p>
            </section>
          ))}
          <a className="cb-link" href="mailto:privacy@klinic.website">
            Email the platform owner
          </a>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

