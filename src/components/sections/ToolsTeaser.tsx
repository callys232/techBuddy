import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { FREE_TOOLS } from "@/mock/tools";
import { TOOL_PAGES } from "@/content/toolPages";
import { GeoArt, PALETTE_TINT } from "@/components/art/GeoArt";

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
            <p className="lead mt-5">Free, and no sign-up.</p>
          </div>
          <Link href="/tools" className="btn-ghost h-11 px-6 text-[13px] self-start lg:self-auto order-last lg:order-none">
            See all {FREE_TOOLS.length} tools <IconArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 [&>*]:min-w-0">
          {tools.map((tool) => {
            const page = TOOL_PAGES[tool.slug];
            const art = page?.art ?? { motif: "orbit" as const, palette: "electric" as const };
            return (
              <Link
                key={tool.slug}
                href={tool.href}
                className="wash group flex items-center gap-4 p-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-4 transition-transform sm:hover:-translate-y-0.5"
                style={{ ["--tint" as string]: PALETTE_TINT[art.palette] }}
              >
                <GeoArt
                  motif={art.motif}
                  palette={art.palette}
                  label={page?.art.label}
                  className="art-frame h-16 w-20 shrink-0 sm:aspect-[16/8] sm:h-auto sm:w-full"
                />
                <span className="min-w-0 flex-1 sm:px-2 sm:pb-2 sm:pt-4">
                  <span className="block font-display text-[17px] sm:text-lg text-[var(--ink)]">{tool.title}</span>
                  <span className="mt-0.5 block text-[13px] sm:text-[14px] text-[var(--ink-muted)] line-clamp-1">{page?.title ?? tool.desc}</span>
                  <span className="tint-text hidden sm:inline-flex mt-4 items-center gap-1.5 text-[13px] font-semibold">
                    Try it free <IconArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
                <IconArrowRight size={17} className="sm:hidden shrink-0 text-[var(--ink-faint)]" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
