import type { Metadata } from "next";
import { TemplatesContent } from "@/components/sections/TemplatesContent";
import { PageHero } from "@/components/layout/PageHero";
import { EnquirySection } from "@/components/forms/EnquirySection";
import { RevealSection } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  alternates: { canonical: "/templates" },
  title: "Templates — Launch in days with a site built on a proven design",
  description:
    "Pick a ready-made design for a store, SaaS, dashboard or company site. We customise it to your brand, connect payments and launch it, usually in one to three weeks.",
  keywords: [
    "website template Nigeria", "Next.js template customisation", "e-commerce template Paystack",
    "SaaS starter", "landing page template",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Launch in days with a proven design | TechBuddy",
    description: "Pick a design. We customise it, connect payments and launch it.",
  },
};

const STEPS = [
  { title: "Pick a design", body: "Browse below and tap Select on one you like. Not sure? Pick the closest." },
  { title: "We customise it", body: "Your brand, your content, your payment provider, your domain." },
  { title: "Launch", body: "Usually one to three weeks. You own the code and every account." },
];

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const picked = template?.slice(0, 80);

  return (
    <div className="bg-[var(--page)]">
      <PageHero
        art={{ motif: "stack", palette: "violet", label: "Ready-made starters" }}
        eyebrow="Templates"
        title={<>Launch in days, <span className="text-[var(--brand)]">not months.</span></>}
        lead="Start from a proven design instead of a blank page. We customise it to your brand, connect your payments and launch it, for a fraction of a custom build."
        primary={{ label: "Browse designs", href: "#designs" }}
        secondary={{ label: "Ask about a design", href: "#customise" }}
        points={["From ₦200k", "1–3 weeks to launch", "You own the code"]}
      />

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section className="pb-12">
        <div className="shell">
          <ol className="grid gap-3 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] font-mono text-[13px] font-bold text-[var(--brand-ink)]">
                  {i + 1}
                </span>
                <div>
                  <p className="font-display text-lg text-[var(--ink)]">{s.title}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-muted)]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Catalogue ────────────────────────────────────────────────── */}
      <RevealSection>
        <section id="designs" className="scroll-mt-20 pb-[var(--section-y)]">
          <div className="shell">
            {/* Nothing here suspends, so it renders on the server: the designs are in the HTML. */}
            <TemplatesContent />
          </div>
        </section>
      </RevealSection>

      {/* ── Its own enquiry form ─────────────────────────────────────── */}
      <EnquirySection
        id="customise"
        tinted
        eyebrow="Customise a design"
        title={picked ? `Let's make ${picked} yours.` : "Tell us what you'd change."}
        lead="A few quick answers and we'll reply with a fixed price and a launch date for your version."
        steps={[
          "We reply within a working day with a fixed price.",
          "You send your logo, content and payment details.",
          "We launch, then hand over the code and accounts.",
        ]}
        form={{
          department: "templates",
          subject: "Template customisation request",
          submitLabel: "Get my fixed price",
          successTitle: "Request received.",
          successBody: "We'll reply within a working day with a price and launch date.",
          whatsappText: picked
            ? `Hi TechBuddy! I'd like the ${picked} template customised for my business.`
            : "Hi TechBuddy! I'd like a template customised for my business.",
          initialValues: picked ? { template: picked } : undefined,
          fields: [
            { kind: "text", name: "template", label: "Which design?", required: true, placeholder: "e.g. LaunchPad, or 'not sure yet'" },
            {
              kind: "choice", name: "needs", label: "What do you need it to do?", multi: true,
              options: ["Take payments", "Sell products", "Bookings", "Blog / content", "Customer accounts", "WhatsApp chat"],
            },
            { kind: "choice", name: "when", label: "When do you need it live?", required: true, options: ["Within 2 weeks", "Within a month", "No rush"] },
            { kind: "url", name: "current", label: "Your current website, if any", placeholder: "https://" },
          ],
        }}
      />
    </div>
  );
}
