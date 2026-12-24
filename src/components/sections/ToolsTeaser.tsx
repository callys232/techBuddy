import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { FREE_TOOLS } from "@/mock/tools";

/** The tools a business owner reaches for before hiring anyone — chosen for
 *  the homepage visitor, not the catalogue order. */
const FEATURED = [
  "cost-estimator",
  "fintech-fees-calculator",
  "mvp-scope",
  "free-audit",
  "repo-health-scan",
  "whatsapp-bot-builder",
];

export function ToolsTeaser() {
  const tools = FEATURED
    .map((slug) => FREE_TOOLS.find((t) => t.slug === slug))
    .filter((t): t is (typeof FREE_TOOLS)[number] => Boolean(t));

  return (
    <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
      <div className="shell">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8 sm:mb-12">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">Free tools</p>
            <h2 className="h-display">Useful even if you never hire us.</h2>
            <p className="lead mt-5">
              Work out costs, compare payment fees, scope your MVP or check
              what&apos;s wrong with your site — free, and most need no sign-up.
            </p>
          </div>
          <Link href="/tools" className="btn-ghost h-11 px-6 text-[13px] self-start lg:self-auto order-last lg:order-none">
            See all {FREE_TOOLS.length} tools <IconArrowRight size={14} />
          </Link>
        </div>

        {/* Phones: a compact tappable list. Larger screens: cards. */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] divide-y divide-[var(--border)] sm:overflow-visible sm:rounded-none sm:border-0 sm:divide-y-0 sm:grid sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
              className="flex items-center gap-4 px-4 py-4 bg-[var(--page)] active:bg-[var(--surface)] sm:rounded-2xl sm:border sm:border-[var(--border)] sm:p-6 sm:flex-col sm:items-stretch sm:gap-0 sm:transition-all sm:hover:-translate-y-0.5 sm:hover:border-[var(--brand)]/40"
            >
              <span className="icon-tile" aria-hidden>{tool.icon}</span>
              <span className="flex-1 min-w-0 sm:flex sm:flex-col">
                <span className="block sm:mt-4 font-display text-[17px] sm:text-lg text-[var(--ink)]">{tool.title}</span>
                <span className="mt-0.5 sm:mt-2 text-[13px] sm:text-[14px] text-[var(--ink-muted)] leading-relaxed line-clamp-1 sm:line-clamp-none sm:flex-1">{tool.desc}</span>
                <span className="hidden sm:inline-flex mt-5 items-center gap-1.5 text-[13px] font-semibold text-[var(--brand)]">
                  Try it free <IconArrowRight size={13} />
                </span>
              </span>
              <IconArrowRight size={17} className="sm:hidden shrink-0 text-[var(--ink-faint)]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
