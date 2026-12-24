import type { Metadata } from "next";
import { HeroTexture } from "@/components/layout/HeroTexture";
import Link from "next/link";
import { IconCheck, IconX, IconArrowRight } from "@tabler/icons-react";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { HomeProcess } from "@/components/home/HomeProcess";
import { HomeFinalCTA } from "@/components/home/HomeFinalCTA";
import { FounderSection } from "@/components/home/HomeProof";

export const metadata: Metadata = {
  title: "About TechBuddy — Who we are and how we work",
  description:
    "TechBuddy is a Lagos-based software studio that builds websites, apps, payment systems and automations for founders and growing businesses — with a fixed price up front and weekly demos.",
};

/** Being explicit about fit is the most useful thing an About page can do:
 *  it saves the wrong-fit visitor a call and tells the right one they're home. */
const GOOD_FIT = [
  "You have a real business problem and want it solved, not just “an app”",
  "You'd rather see progress every week than wait for a big reveal",
  "You want to own your code and not be locked in to us",
  "You're a founder, SME or team that needs senior help without hiring a department",
];

const NOT_FIT = [
  "You need the cheapest possible build and quality is secondary",
  "You want a team to work from a 200-page spec without questions",
  "You need it live by Friday with no scope agreed",
];

const BELIEFS = [
  {
    title: "Your problem comes before our tech",
    body: "We'll happily tell you when a spreadsheet, an existing tool or a smaller build is the better answer. Software is only worth it if it pays for itself.",
  },
  {
    title: "Built for how your customers actually live",
    body: "Patchy connections, cheap phones, bank transfers and WhatsApp aren't edge cases — they're the brief. We design for them first.",
  },
  {
    title: "Plain language, always",
    body: "You'll never need to decode jargon to understand what you're paying for. If we can't explain it simply, we haven't thought it through.",
  },
  {
    title: "Launch, then keep improving",
    body: "A focused product in customers' hands beats a perfect one still in development. We ship early and keep improving it with you.",
  },
];

const DISCIPLINES = [
  { role: "Product & design", desc: "We map how your customers and staff actually work, then design screens that make sense in seconds." },
  { role: "Engineering", desc: "Web, mobile and backend builds with payments and integrations done properly — tested and documented." },
  { role: "Infrastructure", desc: "Hosting, monitoring, backups and security set up so what we launch stays up." },
  { role: "One point of contact", desc: "You talk to the people doing the work. No account managers relaying messages." },
];

export default function AboutPage() {
  return (
    <div className="bg-[var(--page)]">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden pt-32 pb-[var(--section-y)] lg:pt-40">
        <HeroTexture shapes="electric" />
        <div className="shell max-w-4xl">
          <p className="eyebrow mb-6">About TechBuddy</p>
          <h1 className="h-hero max-w-4xl">
            Good software shouldn&apos;t need a big-company budget — or a
            leap of faith.
          </h1>
          <p className="lead mt-7 max-w-2xl">
            We started TechBuddy in Lagos after watching too many founders and
            business owners get burned: quotes that tripled, developers who
            disappeared, and products that never quite worked for real customers.
          </p>
          <p className="lead mt-4 max-w-2xl">
            So we built the studio we&apos;d want to hire — one that starts with
            your problem, agrees the price before writing code, shows you
            progress every week and hands you the keys at the end.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/quote" className="btn-primary h-12 px-7 text-[14px]">
              Get a free quote <IconArrowRight size={15} />
            </Link>
            <Link href="/portfolio" className="btn-ghost h-12 px-7 text-[14px]">
              See how we approach problems
            </Link>
          </div>
        </div>
      </section>

      <FounderSection />

      {/* ── Fit ──────────────────────────────────────────────────── */}
      <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
        <div className="shell">
          <div className="max-w-2xl mb-12">
            <p className="eyebrow mb-4">Are we right for you?</p>
            <h2 className="h-display">Honest about who we&apos;re for.</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="card-quiet bg-[var(--page)] p-7 sm:p-8">
              <h3 className="font-display text-xl text-[var(--ink)] mb-5">We&apos;re a great fit if…</h3>
              <ul className="space-y-3.5">
                {GOOD_FIT.map((t) => (
                  <li key={t} className="flex gap-3 text-[15px] text-[var(--ink-muted)] leading-relaxed">
                    <IconCheck size={18} className="mt-0.5 shrink-0 text-[var(--good)]" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card-quiet bg-[var(--page)] p-7 sm:p-8">
              <h3 className="font-display text-xl text-[var(--ink)] mb-5">We&apos;re probably not, if…</h3>
              <ul className="space-y-3.5">
                {NOT_FIT.map((t) => (
                  <li key={t} className="flex gap-3 text-[15px] text-[var(--ink-muted)] leading-relaxed">
                    <IconX size={18} className="mt-0.5 shrink-0 text-[var(--ink-faint)]" />
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-[13px] text-[var(--ink-faint)]">
                Not sure? Ask anyway — if we&apos;re not the right team, we&apos;ll say so and point you somewhere better.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Beliefs ──────────────────────────────────────────────── */}
      <RevealSection>
        <section className="py-[var(--section-y)]">
          <div className="shell">
            <div className="max-w-2xl mb-12">
              <p className="eyebrow mb-4">What we believe</p>
              <h2 className="h-display">How we make decisions on your project.</h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {BELIEFS.map((b) => (
                <div key={b.title} className="card p-7">
                  <h3 className="font-display text-xl text-[var(--ink)]">{b.title}</h3>
                  <p className="mt-3 text-[15px] text-[var(--ink-muted)] leading-relaxed">{b.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>

      {/* ── Who does the work ────────────────────────────────────── */}
      <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-4">Who does the work</p>
            <h2 className="h-display">A small senior team, scaled to your project.</h2>
            <p className="lead mt-5">
              Every project is covered by these four disciplines. Small builds
              stay lean; bigger ones bring in more engineers from our network —
              you always know who&apos;s on it.
            </p>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {DISCIPLINES.map((d) => (
              <div key={d.role} className="border-t border-[var(--border)] pt-5">
                <dt className="font-display text-lg text-[var(--ink)]">{d.role}</dt>
                <dd className="mt-2 text-[14px] text-[var(--ink-muted)] leading-relaxed">{d.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <RevealSection><HomeProcess /></RevealSection>
      <HomeFinalCTA />
    </div>
  );
}
