import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { PROCESS_STEPS } from "@/mock/situations";

const STEP_TINTS = ["#2B4BFF", "#00D68F", "#FF3D8B", "#FF9F1A"];

export function HomeProcess() {
  return (
    <section className="py-[var(--section-y)]">
      <div className="shell">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">How it works</p>
            <h2 className="h-display">No surprises, from first call to launch.</h2>
          </div>
          <p className="lead max-w-md">
            You always know what&apos;s being built, what it costs and when it
            lands — because you see it every week.
          </p>
        </div>

        {/* Phones: a vertical timeline. Larger screens: four cards. */}
        <ol className="grid gap-0 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, i) => (
            <li
              key={step.title}
              className="relative flex flex-col pl-14 pb-8 last:pb-0 wash-sm sm:p-6 sm:last:pb-6"
              style={{ ["--tint" as string]: STEP_TINTS[i % STEP_TINTS.length] }}
            >
              {/* timeline line on phones */}
              {i < PROCESS_STEPS.length - 1 && (
                <span aria-hidden className="sm:hidden absolute left-[19px] top-11 bottom-1 w-px bg-[var(--border)]" />
              )}
              <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full font-mono text-[13px] font-bold text-white sm:static sm:h-12 sm:w-12 sm:rounded-xl sm:text-[15px]" style={{ background: "var(--tint)", boxShadow: "0 8px 24px -8px var(--tint)" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1.5 sm:mt-4 font-display text-xl text-[var(--ink)]">{step.title}</h3>
              <p className="mt-3 text-[14px] text-[var(--ink-muted)] leading-relaxed flex-1">{step.body}</p>
              <p className="mt-3 sm:mt-6 sm:pt-4 sm:border-t border-[var(--border)] text-[13px]">
                <span className="text-[var(--ink-faint)]">You get: </span>
                <span className="font-semibold text-[var(--ink)]">{step.youGet}</span>
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4">
          <Link href="/contact" className="btn-primary h-12 sm:h-11 px-6 text-[14px] sm:text-[13px]">
            Book a free strategy call <IconArrowRight size={14} />
          </Link>
          <Link href="/pricing" className="inline-flex min-h-11 items-center justify-center text-[13px] font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)]">
            See pricing →
          </Link>
        </div>
      </div>
    </section>
  );
}
