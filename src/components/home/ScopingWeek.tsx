import Link from "next/link";
import { IconArrowRight, IconCheck, IconCalendarWeek } from "@tabler/icons-react";
import { SCOPING_WEEK } from "@/content/offers";

/** The small first step for visitors who aren't ready to commit to a full build. */
export function ScopingWeek({ compact = false }: { compact?: boolean }) {
  const s = SCOPING_WEEK;
  return (
    <section className={compact ? "py-12" : "py-[var(--section-y)]"}>
      <div className="shell">
        <div className="card overflow-hidden p-0 lg:grid lg:grid-cols-[1fr_1.15fr]">
          <div className="p-6 sm:p-10 bg-[color-mix(in_srgb,var(--brand)_6%,var(--surface))]">
            <p className="eyebrow mb-4">Not ready to commit?</p>
            <h2 className="h-section">Start with a {s.name}.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-muted)]">
              One week, one fixed fee. You walk away with a plan and a firm price,
              whether or not you build with us.
            </p>

            <div className="mt-7 flex items-end gap-3">
              <span className="font-display text-4xl text-[var(--ink)]">{s.price}</span>
              <span className="pb-1.5 text-[13px] text-[var(--ink-faint)]">· {s.duration}</span>
            </div>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--good)]/15 px-3 py-1 text-[12px] font-semibold text-[var(--good)]">
              <IconCheck size={13} stroke={3} /> {s.credit}
            </p>

            <Link href={s.contactHref} className="btn-primary mt-8 h-12 w-full sm:w-auto px-7 text-[14px]">
              <IconCalendarWeek size={16} /> Book a {s.name}
              <IconArrowRight size={15} />
            </Link>
          </div>

          <div className="p-6 sm:p-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-faint)] mb-5">
              At the end of the week you get
            </p>
            <ul className="space-y-4">
              {s.deliverables.map((d) => (
                <li key={d} className="flex gap-3 text-[15px] leading-relaxed text-[var(--ink)]">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
                    <IconCheck size={12} stroke={3} />
                  </span>
                  {d}
                </li>
              ))}
            </ul>
            <p className="mt-7 text-[13px] text-[var(--ink-faint)] leading-relaxed">
              Small, clear projects don&apos;t need this. The first call is always free,
              and we&apos;ll tell you if you can skip straight to a fixed quote.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
