import Link from "next/link";
import { IconArrowRight, IconBrandWhatsapp, IconCheck } from "@tabler/icons-react";
import { SITUATIONS } from "@/mock/situations";
import { HeroVisual } from "@/components/home/HeroVisual";
import { HeroRotator } from "@/components/home/HeroRotator";
import { HeroParallax } from "@/components/home/HeroParallax";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";

const ASSURANCES = ["Fixed price before we start", "A working demo every week", "You own the code"];

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-24 sm:pt-36 lg:pt-40 lg:pb-[var(--section-y)]">
      <HeroBackdrop />

      <div className="shell relative grid grid-cols-1 items-center gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-12 [&>*]:min-w-0">
        {/* ── Message ─────────────────────────────────────────────── */}
        <div className="fade-up">
          <span className="mono-tag mb-6">
            <span className="pulse-dot" /> Lagos · building for businesses worldwide
          </span>

          <p className="mb-3 font-display text-[clamp(1.15rem,0.9rem+1vw,1.5rem)] font-semibold text-[var(--ink-muted)]">
            You run the business.
          </p>

          <h1 className="h-hero !text-[clamp(2.5rem,1rem+3.7vw,3.9rem)] !leading-[1.04]">
            <span className="sr-only">We build the software that makes it easier.</span>
            <span aria-hidden>
              <span className="block">We build the</span>
              <HeroRotator />
              <span className="block">that makes it easier.</span>
            </span>
          </h1>

          <p className="lead mt-6 max-w-lg">
            Websites, apps, payments and automation for founders and growing teams.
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
        <HeroParallax className="fade-up px-2 pb-6 [animation-delay:150ms] sm:px-6 lg:px-0 lg:self-start lg:pt-16">
          <HeroVisual />
        </HeroParallax>
      </div>
    </section>
  );
}

/** Vector backdrop: brand-colour glows, a turning orbit and a dot wave.
 *  The colour sits on the visual's side so the headline stays readable. */
function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="bg-grid absolute inset-0 opacity-70" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="hb-blue"><stop offset="0" stopColor="#2B4BFF" stopOpacity=".55" /><stop offset="1" stopColor="#2B4BFF" stopOpacity="0" /></radialGradient>
          <radialGradient id="hb-violet"><stop offset="0" stopColor="#8B5CFF" stopOpacity=".45" /><stop offset="1" stopColor="#8B5CFF" stopOpacity="0" /></radialGradient>
          <radialGradient id="hb-mint"><stop offset="0" stopColor="#00F0A0" stopOpacity=".28" /><stop offset="1" stopColor="#00F0A0" stopOpacity="0" /></radialGradient>
          <radialGradient id="hb-pink"><stop offset="0" stopColor="#FF3D8B" stopOpacity=".3" /><stop offset="1" stopColor="#FF3D8B" stopOpacity="0" /></radialGradient>
          <pattern id="hb-dots" width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#9FB4FF" fillOpacity=".22" />
          </pattern>
          <linearGradient id="hb-fade" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity=".25" /><stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="hb-mask"><rect width="1440" height="900" fill="url(#hb-fade)" /></mask>
        </defs>

        <g className="hero-blob"><circle cx="1130" cy="300" r="420" fill="url(#hb-blue)" /></g>
        <g className="hero-blob hero-blob-2"><circle cx="1320" cy="640" r="360" fill="url(#hb-violet)" /></g>
        <g className="hero-blob"><circle cx="820" cy="760" r="300" fill="url(#hb-mint)" /></g>
        <g className="hero-blob hero-blob-2"><circle cx="160" cy="80" r="320" fill="url(#hb-pink)" /></g>

        {/* dot field, fading in towards the visual */}
        <rect width="1440" height="900" fill="url(#hb-dots)" mask="url(#hb-mask)" />

        {/* orbit rings with a travelling planet */}
        <g className="hero-spin max-sm:hidden">
          <circle cx="1100" cy="430" r="330" fill="none" stroke="#5B7CFF" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 12" />
          <circle cx="1430" cy="430" r="9" fill="#00F0A0" />
          <circle cx="770" cy="430" r="5" fill="#FFD23F" />
        </g>
        <circle className="max-sm:hidden" cx="1100" cy="430" r="240" fill="none" stroke="#8B5CFF" strokeOpacity=".22" strokeWidth="1" />

        {/* soft wave lines */}
        <path d="M0 760 C 260 700, 480 820, 760 760 S 1220 690, 1440 740" fill="none" stroke="#38BDF8" strokeOpacity=".18" strokeWidth="1.5" />
        <path d="M0 800 C 300 740, 520 860, 800 800 S 1240 730, 1440 790" fill="none" stroke="#FF6FB5" strokeOpacity=".12" strokeWidth="1.5" />
      </svg>
      {/* keep the bottom edge calm where the next section starts */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--page)]" />
    </div>
  );
}
