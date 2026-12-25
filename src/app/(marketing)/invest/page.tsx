import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import Link from "next/link";
import { IconArrowRight, IconCheck, IconX } from "@tabler/icons-react";
import { PageHero } from "@/components/layout/PageHero";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { HomeFinalCTA } from "@/components/home/HomeFinalCTA";
import { INVEST_SCHEMES } from "@/mock/invest";

export const metadata: Metadata = {
  alternates: { canonical: "/invest" },
  title: "Build now, pay differently — equity and revenue-share builds",
  description:
    "Strong idea, not much cash? For a small number of founders each year we build in exchange for equity or a share of revenue. See if you're a fit, then apply in ten minutes.",
  keywords: [
    "build app for equity Nigeria", "revenue share development", "startup co-build studio Lagos",
    "technical co-founder alternative", "non-dilutive grant help",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Build now, pay differently | TechBuddy",
    description: "Equity, revenue-share and grant support for founders with strong ideas.",
  },
};

const GOOD_FIT = [
  "You've talked to real customers and can name the problem they'd pay to fix",
  "You (or your team) can sell and run the business while we build",
  "There's a clear path to revenue within a year of launch",
  "You want a long-term technical partner, not just a cheap build",
];

const NOT_FIT = [
  "The idea hasn't been tested with anyone yet",
  "You need us to find the customers too",
  "You want it free with no commitment on either side",
];

const HOW = [
  { title: "Send a short brief", body: "Ten minutes, no deck needed. The problem, the customer, and why you." },
  { title: "We review it personally", body: "You hear back within five working days, yes or no, with our reasons." },
  { title: "A working session", body: "If it's promising, we spend an hour pressure-testing the idea together." },
  { title: "Agree the terms in writing", body: "Equity, revenue share or reduced fees, with clear milestones on both sides." },
];

export default function InvestPage() {
  return (
    <div className="bg-[var(--page)]">
      <PageHero
        art={{ motif: "growth", palette: "electric", label: "Funding & support" }}
        eyebrow="Invest & co-build"
        title={<>A strong idea, <span className="text-[var(--brand)]">without the cash to build it?</span></>}
        lead="For a few founders a year, we build for equity or a revenue share instead of the full fee up front."
        primary={{ label: "Check if you're a fit", href: "#fit" }}
        secondary={{ label: "Apply now", href: "/invest/apply" }}
      />

      {/* ── Ways we can work ─────────────────────────────────────────── */}
      <RevealSection>
        <section className="pb-[var(--section-y)]">
          <div className="shell">
            <p className="eyebrow mb-4">Ways we can work</p>
            <h2 className="h-section max-w-2xl">Five ways to pay for a build, besides cash.</h2>
            <div className="swipe-row mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {INVEST_SCHEMES.map((s) => (
                <article key={s.name} className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
                  <span className="self-start rounded-full bg-[var(--brand)]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--brand)]">
                    {s.type}
                  </span>
                  <h3 className="mt-4 font-display text-xl text-[var(--ink)]">{s.name}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[var(--ink-muted)]">{s.description}</p>
                  <p className="mt-5 border-t border-[var(--border)] pt-4 text-[13px] text-[var(--ink-muted)]">
                    <span className="font-semibold text-[var(--ink)]">Best for: </span>
                    {s.eligibility}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-10 sm:mt-14">
              <CtaBand
                bare
                palette="sun"
                motif="growth"
                artLabel="Apply in minutes"
                title="One of these fits? Apply today."
                line="About 10 minutes. It goes straight to the people who decide."
                primary={{ label: "Start your application", href: "/invest/apply" }}
                secondary={{ label: "Check if you qualify", href: "#fit" }}
              />
            </div>
          </div>
        </section>
      </RevealSection>

      {/* ── Fit check ────────────────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <section id="fit" className="scroll-mt-20 py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
          <div className="shell">
            <p className="eyebrow mb-4">Are you a fit?</p>
            <h2 className="h-section max-w-2xl">Be honest with yourself here. It saves us both time.</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-[var(--good)]/30 bg-[var(--page)] p-6 sm:p-7">
                <p className="font-display text-lg text-[var(--ink)]">Likely a good fit if…</p>
                <ul className="mt-5 space-y-4">
                  {GOOD_FIT.map((g) => (
                    <li key={g} className="flex gap-3 text-[15px] leading-relaxed text-[var(--ink)]">
                      <IconCheck size={18} className="mt-0.5 shrink-0 text-[var(--good)]" stroke={2.5} />
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--page)] p-6 sm:p-7">
                <p className="font-display text-lg text-[var(--ink)]">Probably not yet if…</p>
                <ul className="mt-5 space-y-4">
                  {NOT_FIT.map((g) => (
                    <li key={g} className="flex gap-3 text-[15px] leading-relaxed text-[var(--ink-muted)]">
                      <IconX size={18} className="mt-0.5 shrink-0 text-[var(--ink-faint)]" />
                      {g}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-[14px] leading-relaxed text-[var(--ink-muted)]">
                  Not there yet? Our{" "}
                  <Link href="/tools/mvp-scope" className="link-underline font-semibold">MVP scope tool</Link>{" "}
                  and a{" "}
                  <Link href="/contact?topic=scoping-week" className="link-underline font-semibold">Scoping Week</Link>{" "}
                  are cheaper first steps.
                </p>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <section className="py-[var(--section-y)]">
          <div className="shell grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
            <div>
              <p className="eyebrow mb-4">How it works</p>
              <h2 className="h-section">From brief to signed terms.</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-muted)]">
                Separate from our normal quotes, and read by the people who decide.
              </p>
              <Link href="/invest/apply" className="btn-primary mt-8 h-12 w-full sm:w-auto px-7 text-[15px]">
                Start your application <IconArrowRight size={15} />
              </Link>
            </div>
            <ol className="space-y-0">
              {HOW.map((h, i) => (
                <li key={h.title} className="relative pl-14 pb-8 last:pb-0">
                  {i < HOW.length - 1 && <span aria-hidden className="absolute left-[19px] top-11 bottom-1 w-px bg-[var(--border)]" />}
                  <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand)] font-mono text-[13px] font-bold text-[var(--brand-ink)]">
                    {i + 1}
                  </span>
                  <h3 className="pt-1.5 font-display text-xl text-[var(--ink)]">{h.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink-muted)]">{h.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </RevealSection>

      <RevealSection delay={0.05}>
        <HomeFinalCTA />
      </RevealSection>
    </div>
  );
}
