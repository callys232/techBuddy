import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import Link from "next/link";
import {
  IconAlertTriangle,
  IconArrowRight,
  IconCloudDollar,
  IconRocket,
  IconShieldCheck,
} from "@tabler/icons-react";
import { PageHero } from "@/components/layout/PageHero";
import { EnquirySection } from "@/components/forms/EnquirySection";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { DEVOPS_STACK } from "@/mock/services";

export const metadata: Metadata = {
  alternates: { canonical: "/devops" },
  title: "Keep your app online — DevOps, hosting and reliability",
  description:
    "Outages, scary deploys or a cloud bill that keeps growing? We set up safe releases, monitoring, backups and right-sized hosting, then hand it over in plain English.",
  keywords: [
    "DevOps Nigeria", "website keeps going down", "CI/CD setup",
    "reduce AWS bill", "server monitoring", "backup and disaster recovery",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Keep your app online | TechBuddy",
    description: "Safe releases, monitoring, backups and a cloud bill that makes sense.",
  },
};

const SYMPTOMS = [
  {
    icon: IconAlertTriangle,
    title: "It goes down, and you hear from customers first",
    fix: "Alerts reach us before customers notice. Common failures restart themselves.",
  },
  {
    icon: IconRocket,
    title: "Every update is a gamble",
    fix: "Automated tests and one-click releases with instant rollback.",
  },
  {
    icon: IconCloudDollar,
    title: "The cloud bill keeps climbing",
    fix: "We cut what you don't use and alert you before the bill jumps.",
  },
  {
    icon: IconShieldCheck,
    title: "If the server died tonight, you'd lose data",
    fix: "Tested daily backups and a written plan to get back online.",
  },
];

const DELIVERABLES = [
  "A written health check: what's risky, what it costs you, what to fix first",
  "Automated deploys with one-click rollback",
  "Uptime and error monitoring with alerts to you and us",
  "Tested backups and a recovery plan",
  "A plain-English handover doc your next developer can follow",
];

export default function DevOpsPage() {
  return (
    <div className="bg-[var(--page)]">
      <PageHero
        art={{ motif: "automate", palette: "sky", label: "Uptime & DevOps" }}
        eyebrow="Reliability & hosting"
        title={<>Keep your app online, <span className="text-[var(--brand)]">without babysitting it.</span></>}
        lead="A setup that watches itself, so outages and surprise bills stop. We build it and hand it over."
        primary={{ label: "Request a free health check", href: "#health-check" }}
        secondary={{ label: "See full service details", href: "/services/devops" }}
        points={["Setup from ₦300k", "Works with your current host", "You keep every account"]}
      />

      {/* ── Symptoms → fixes ─────────────────────────────────────────── */}
      <RevealSection>
        <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
          <div className="shell">
            <p className="eyebrow mb-4">Sound familiar?</p>
            <h2 className="h-section max-w-2xl">The four problems we&apos;re usually called in for.</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {SYMPTOMS.map(({ icon: Icon, title, fix }) => (
                <article key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--page)] p-6">
                  <Icon size={22} className="text-[var(--brand)]" />
                  <h3 className="mt-4 font-display text-[1.2rem] leading-snug text-[var(--ink)]">{title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-muted)]">
                    <span className="font-semibold text-[var(--ink)]">What we do: </span>
                    {fix}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-10 sm:mt-14">
              <CtaBand
                bare
                palette="sky"
                motif="rescue"
                artLabel="Fix in hours"
                title="Site down right now?"
                line="Message us. A real person replies, fast."
                primary={{ whatsapp: "Hi TechBuddy, our site/app is down and we need help.", label: "WhatsApp us now" }}
                secondary={{ label: "Book a health check", href: "#health-check" }}
              />
            </div>
          </div>
        </section>
      </RevealSection>

      {/* ── What you get ─────────────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <section className="py-[var(--section-y)]">
          <div className="shell grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <p className="eyebrow mb-4">What you get</p>
              <h2 className="h-section">A setup you understand, not a black box.</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-muted)]">
                One to three weeks. Then run it yourself or keep us on a plan.
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                {DEVOPS_STACK.map((t) => (
                  <span key={t} className="rounded-full border border-[var(--border)] px-3 py-1 font-mono text-[12px] text-[var(--ink-muted)]">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <ul className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
              {DELIVERABLES.map((d) => (
                <li key={d} className="flex gap-3 px-5 py-4 text-[15px] leading-relaxed text-[var(--ink)]">
                  <IconShieldCheck size={19} className="mt-0.5 shrink-0 text-[var(--good)]" />
                  {d}
                </li>
              ))}
              <li className="px-5 py-4">
                <Link href="/pricing" className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-[var(--brand)]">
                  See maintenance plans <IconArrowRight size={14} />
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </RevealSection>

      {/* ── Its own enquiry form ─────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <EnquirySection
          id="health-check"
          tinted
          eyebrow="Free health check"
          title="Tell us what's going wrong."
          lead="Five quick questions. We'll look at your setup and reply with the three biggest risks and what each would cost to fix, free."
          steps={[
            "We read your answers and may ask for read-only access.",
            "Within two working days you get a short written health check.",
            "If you want us to fix it, you get a fixed price first.",
          ]}
          form={{
            department: "devops",
            subject: "DevOps health check request",
            submitLabel: "Request my health check",
            successTitle: "Health check requested.",
            successBody: "We'll reply within a working day to arrange access.",
            whatsappText: "Hi TechBuddy! I'd like a free DevOps health check.",
            fields: [
              {
                kind: "choice", name: "problems", label: "What's going wrong?", multi: true, required: true,
                options: ["Site goes down", "Deploys break things", "Slow under traffic", "Cloud bill too high", "No backups", "Security worries"],
              },
              {
                kind: "choice", name: "host", label: "Where is it hosted?",
                options: ["AWS", "Google Cloud", "Azure", "Vercel / Netlify", "DigitalOcean", "cPanel / shared", "Not sure"],
              },
              {
                kind: "choice", name: "urgency", label: "How urgent is it?", required: true,
                options: ["It's down now", "This month", "Planning ahead"],
              },
              { kind: "url", name: "site", label: "Your website or app link", placeholder: "https://" },
              { kind: "textarea", name: "details", label: "Anything else we should know?", rows: 3, placeholder: "e.g. it crashes every time we run a promotion" },
            ],
          }}
        />
      </RevealSection>
    </div>
  );
}
