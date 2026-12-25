import type { Metadata } from "next";
import { PageVectors } from "@/components/bg/PageVectors";
import Link from "next/link";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { ContactEmail } from "@/components/ui/ContactEmail";

export const metadata: Metadata = {
  alternates: { canonical: "/ndpr" },
  title: "Data Protection Statement (NDPA 2023)",
  description: "How TechBuddy handles personal data under the Nigeria Data Protection Act 2023 and the NDPC's GAID 2025.",
};

const LAST_UPDATED = "1 June 2026";

export default function NdprPage() {
  return (
    <div className="relative overflow-hidden min-h-screen bg-[var(--page)]">
      <PageVectors variant="minimal" intensity={0.5} />
      <div className="relative z-10 mx-auto max-w-3xl px-[var(--container-px)] py-[var(--section-y)]">
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--brand)]">Legal · Compliance</span>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-[var(--ink)] mb-2">Data Protection Statement</h1>
        <p className="text-sm text-[var(--ink-faint)] mb-10">Last updated: {LAST_UPDATED}</p>

        <div className="space-y-10 text-[var(--ink)]/75 text-[15px] leading-[1.85]">

          <div className="rounded-xl border border-[var(--brand)]/30 bg-[var(--brand)]/5 p-5">
            <p className="text-sm text-[var(--ink)]/80">
              This statement covers TechBuddy Africa&apos;s compliance with the <strong className="text-[var(--ink)]">Nigeria Data Protection Act 2023 (NDPA)</strong>, which replaced the NDPR 2019, and the Nigeria Data Protection Commission&apos;s <strong className="text-[var(--ink)]">General Application and Implementation Directive (GAID) 2025</strong>. We also build NDPA compliance into every product we ship for clients.
            </p>
          </div>

          <section>
            <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-3">Our compliance measures</h2>
            <div className="space-y-4">
              {[
                {
                  title: "Lawful basis for every data point",
                  body: "We document the lawful basis (consent, contract, or legitimate interest) for every category of personal data we process. We do not collect data we cannot justify.",
                },
                {
                  title: "Consent management",
                  body: "Where we rely on consent, it is freely given, specific, informed, and unambiguous. We record consent timestamps and policy versions. Consent can be withdrawn at any time by contacting us through the details at the bottom of this page.",
                },
                {
                  title: "Data minimisation",
                  body: "We collect only the minimum data required to deliver our services. Personal data is not shared between systems unnecessarily.",
                },
                {
                  title: "Encryption at rest and in transit",
                  body: "All personal data is encrypted at rest (AES-256) and transmitted exclusively over TLS 1.3. We do not store plaintext passwords or card numbers.",
                },
                {
                  title: "Data stored outside Nigeria",
                  body: "Some of the services we use (hosting, database, email) may store data outside Nigeria. Where that happens we rely on the transfer bases the NDPA allows and use providers with strong security and contractual safeguards.",
                },
                {
                  title: "Access controls",
                  body: "Personal data is accessible only to team members who require it for their role. All access is protected by two-factor authentication and logged.",
                },
                {
                  title: "Breach notification",
                  body: "If a breach puts your data at risk, we will notify the Nigeria Data Protection Commission (NDPC) within 72 hours of becoming aware of it, and tell affected people without delay where the risk to them is high, as the NDPA requires.",
                },
                {
                  title: "Third-party processor agreements",
                  body: "All third-party services that process personal data on our behalf have signed Data Processing Agreements (DPAs) or provide equivalent compliance commitments.",
                },
                {
                  title: "Data retention and deletion",
                  body: "We maintain a data retention schedule. Personal data is deleted when the retention period expires or upon request from the data subject.",
                },
                {
                  title: "Annual audit",
                  body: "We conduct an annual internal audit of our data processing activities and update our records of processing activities (ROPA) accordingly.",
                },
              ].map(({ title, body }) => (
                <div key={title} className="flex gap-4">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand)]/15">
                    <span className="block h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
                  </span>
                  <div>
                    <p className="font-heading font-semibold text-[var(--ink)] mb-0.5">{title}</p>
                    <p className="text-sm text-[var(--ink)]/60 leading-relaxed">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <RevealSection>
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-3">Data protection in client projects</h2>
            <p>
              Every product we build for clients includes NDPA data protection basics as a default, not an optional add-on. This includes: privacy policy templates, consent capture flows, data deletion workflows, cookie consent banners, and secure data handling practices. We will advise clients on their specific compliance obligations during the discovery phase.
            </p>
          </section>
          </RevealSection>

          <RevealSection delay={0.05}>
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-3">Your data subject rights</h2>
            <p>Under the NDPA 2023, you have the right to access, correct, delete, and port your personal data. See our full <Link href="/privacy" className="text-[var(--brand)] hover:underline">Privacy Policy</Link> for details on how to exercise these rights.</p>
          </section>
          </RevealSection>

          <RevealSection delay={0.05}>
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-3">Complaints</h2>
            <p>
              If you believe we have not handled your data in accordance with the NDPA, please contact us first through <ContactEmail />. You also have the right to lodge a complaint directly with the Nigeria Data Protection Commission (NDPC) at <strong className="text-[var(--ink)]">ndpc.gov.ng</strong>.
            </p>
          </section>
          </RevealSection>

          <RevealSection delay={0.05}>
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-3">Contact</h2>
            <p>
              Data protection contact: <ContactEmail /><br />
              TechBuddy Africa · Lagos, Nigeria
            </p>
          </section>
          </RevealSection>
        </div>
      </div>
    </div>
  );
}

