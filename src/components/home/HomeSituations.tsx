import Link from "next/link";
import { CtaBand } from "@/components/layout/CtaBand";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { SITUATIONS } from "@/mock/situations";
import { GeoArt, SITUATION_ART, PALETTE_TINT } from "@/components/art/GeoArt";

export function HomeSituations() {
  return (
    <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
      <div className="shell">
        <div className="max-w-2xl mb-8 md:mb-14">
          <p className="eyebrow mb-4">Sound familiar?</p>
          <h2 className="h-display">Start with the problem. We&apos;ll work out the software.</h2>
          <p className="lead mt-5">No spec needed. Find your headache below.</p>
        </div>

        <p className="md:hidden mb-3 text-[13px] font-medium text-[var(--ink-faint)]" aria-hidden>
          Swipe to see all {SITUATIONS.length} →
        </p>
        <div className="swipe-row grid gap-5 md:grid-cols-2">
          {SITUATIONS.map((s) => {
            const art = SITUATION_ART[s.id] ?? { motif: "quarters", palette: "electric" };
            return (
            <article
              key={s.id}
              id={s.id}
              className="scroll-mt-28 wash p-4 sm:p-5 flex flex-col"
              style={{ ["--tint" as string]: PALETTE_TINT[art.palette] }}
            >
              <GeoArt
                motif={art.motif}
                palette={art.palette}
                label={SITUATION_ART[s.id]?.label}
                animate
                className="art-frame aspect-[16/7] w-full"
              />
              <div className="flex flex-1 flex-col px-2 pb-2 pt-5 sm:px-3 sm:pt-6">
              <p className="font-display text-[1.3rem] sm:text-[1.45rem] leading-snug text-[var(--ink)]">
                &ldquo;{s.quote}&rdquo;
              </p>
              <p className="mt-3 text-[14px] text-[var(--ink-muted)] leading-relaxed">{s.pain}</p>

              <div className="mt-5 pt-5 sm:mt-6 sm:pt-6 border-t border-[var(--border)]">
                <p className="tint-text font-mono text-[11px] font-semibold uppercase tracking-[0.14em] mb-3">
                  What you get
                </p>
                <ul className="space-y-2">
                  {s.outcomes.map((o) => (
                    <li key={o} className="flex gap-2.5 text-[14px] text-[var(--ink-muted)]">
                      <IconCheck size={16} className="mt-0.5 shrink-0 text-[var(--good)]" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto pt-6 sm:pt-7 flex flex-wrap items-center gap-x-5 gap-y-1">
                <Link
                  href={s.service.href}
                  className="tint-text inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold hover:gap-2.5 transition-all"
                >
                  {s.service.label} <IconArrowRight size={14} />
                </Link>
                <Link
                  href={s.tool.href}
                  className="inline-flex min-h-11 items-center text-[13px] text-[var(--ink-muted)] underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--ink)] hover:decoration-[var(--ink-faint)]"
                >
                  {s.tool.label}
                </Link>
                <span className="ml-auto font-mono text-[11px] text-[var(--ink-faint)]">{s.startingFrom}</span>
              </div>
              </div>
            </article>
            );
          })}
        </div>

        <div className="mt-10 sm:mt-14">
          <CtaBand
            bare
            palette="electric"
            motif="chat"
            artLabel="Your situation"
            title="Not on the list? Tell us yours."
            line="A short reply within a working day. No sales pitch."
            primary={{ label: "Describe your problem", href: "/quote" }}
            secondary={{ whatsapp: "Hi TechBuddy! I have a problem I'd like help with." }}
          />
        </div>
      </div>
    </section>
  );
}
