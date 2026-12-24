import Link from "next/link";
import { IconArrowRight, IconBrandWhatsapp, IconCheck } from "@tabler/icons-react";
import { SITUATIONS } from "@/mock/situations";
import { HeroVisual } from "@/components/home/HeroVisual";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";

const ASSURANCES = ["Fixed price before we start", "A working demo every week", "You own the code"];

export function HomeHero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-24 sm:pt-36 lg:pt-40 lg:pb-[var(--section-y)]">
      {/* tech texture: grid + two glows */}
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow-orb -left-40 -top-40 h-[520px] w-[520px] opacity-60" />
      <div
        aria-hidden
        className="glow-orb right-[-10%] top-[20%] h-[420px] w-[420px] opacity-40 [background:radial-gradient(circle,color-mix(in_srgb,var(--accent-2)_45%,transparent),transparent_65%)]"
      />

      <div className="shell relative grid grid-cols-1 items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12 [&>*]:min-w-0">
        {/* ── Message ─────────────────────────────────────────────── */}
        <div className="fade-up">
          <span className="mono-tag mb-6">
            <span className="pulse-dot" /> Lagos · building for businesses worldwide
          </span>

          <h1 className="h-hero !text-[clamp(2.6rem,1.4rem+4.4vw,4.6rem)]">
            You run the business. <span className="text-glow">We build the software</span> that makes it easier.
          </h1>

          <p className="lead mt-6 max-w-xl">
            Websites, apps, payment systems and automations for founders and growing teams.
            Tell us what&apos;s slowing you down. We&apos;ll tell you honestly what it takes to fix it.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/quote" className="btn-primary h-12 px-7 text-[15px]">
              Get a free quote <IconArrowRight size={16} />
            </Link>
            <Link href="/tools/cost-estimator" className="btn-ghost h-12 px-7 text-[15px]">
              See what it would cost
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2.5">
            {ASSURANCES.map((a) => (
              <li key={a} className="flex items-center gap-2 text-[13.5px] text-[var(--ink-muted)]">
                <IconCheck size={15} stroke={2.5} className="text-[var(--brand)]" />
                {a}
              </li>
            ))}
          </ul>

          {/* Self-selection, as chips */}
          <div className="mt-10">
            <p className="mb-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--ink-faint)]">
              Where are you right now?
            </p>
            <div className="swipe-row swipe-chips flex flex-wrap gap-2">
              {SITUATIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-[var(--surface)]/60 px-4 text-[13.5px] text-[var(--ink)] backdrop-blur transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                  {s.short}
                </a>
              ))}
            </div>
          </div>

          <a
            href={`https://wa.me/${WA}?text=${encodeURIComponent("Hi TechBuddy! I'd like to talk about a project.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-[13.5px] text-[var(--ink-muted)] transition-colors hover:text-[#25D366]"
          >
            <IconBrandWhatsapp size={16} />
            A real person replies within 24 hours on WhatsApp
          </a>
        </div>

        {/* ── Product visual ──────────────────────────────────────── */}
        <div className="fade-up px-2 pb-6 [animation-delay:150ms] sm:px-6 lg:px-0">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
