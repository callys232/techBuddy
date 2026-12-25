import { Fragment } from "react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import { HeroTexture } from "@/components/layout/HeroTexture";
import Link from "next/link";
import { TOOL_PAGES } from "@/content/toolPages";
import { GeoArt, PALETTE_TINT, type ArtMotif, type ArtPalette } from "@/components/art/GeoArt";
import { IconArrowRight } from "@tabler/icons-react";
import { FREE_TOOLS, type FreeTool } from "@/mock/tools";
import { ToolSearch } from "@/components/tools/ToolSearch";
import { HomeFinalCTA } from "@/components/home/HomeFinalCTA";
import { HAS_SUPABASE } from "@/lib/supabase/client";

export const metadata: Metadata = {
  alternates: { canonical: "/tools" },
  title: "Free tools for founders and small businesses",
  description:
    `${FREE_TOOLS.length} tools to plan a build, run your business and check what you already have: cost estimator, payment fee calculator, invoice and QR generators, website audit and more. Most are free with no sign-up.`,
  keywords: [
    "project cost estimator", "how much does an app cost",
    "paystack vs flutterwave fees", "free website audit",
    "invoice generator", "qr code generator", "business name generator",
    "MVP scope", "NDPR checker",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Free tools for founders and small businesses | TechBuddy",
    description: "Plan a build, run your business, and check what you already have — most tools are free with no sign-up.",
  },
};

/* Grouped by what the visitor is trying to get done. Any tool not listed
   here still shows, under "More tools", so a new catalogue entry can't
   silently disappear from this page. */
const GROUPS: { title: string; intro: string; slugs: string[] }[] = [
  {
    title: "Planning a build",
    intro: "Work out what to build, what it costs and how long it takes — before you talk to anyone.",
    slugs: ["cost-estimator", "mvp-scope", "timeline-estimator", "build-vs-buy", "stack-picker", "pmf-score", "hire-rate-calculator"],
  },
  {
    title: "Running your business",
    intro: "Everyday tools for getting paid, getting found and serving customers.",
    slugs: ["invoice-generator", "vat-receipt-maker", "profit-margin-calculator", "fintech-fees-calculator", "whatsapp-link-generator", "whatsapp-bot-builder", "qr-code-generator", "name-generator", "business-plan-generator"],
  },
  {
    title: "Tax and compliance",
    intro: "Work out your tax under the 2026 rules and get your data protection basics right.",
    slugs: ["paye-calculator", "small-business-tax-check", "privacy-policy-generator", "ndpr-checker"],
  },
  {
    title: "Checking what you already have",
    intro: "Find out what's wrong with your site, code or compliance before it costs you.",
    slugs: ["free-audit", "premium-audit", "repo-health-scan", "downtime-cost-calculator"],
  },
];

const GROUP_ART: { motif: ArtMotif; palette: ArtPalette; label: string }[] = [
  { motif: "stack", palette: "electric", label: "Plan" },
  { motif: "pay", palette: "forest", label: "Run" },
  { motif: "compare", palette: "sky", label: "Tax" },
  { motif: "rescue", palette: "jam", label: "Check" },
  { motif: "growth", palette: "sun", label: "Grow" },
  { motif: "orbit", palette: "violet", label: "More" },
];

function ToolCard({ tool, fallback }: { tool: FreeTool; fallback: { motif: ArtMotif; palette: ArtPalette } }) {
  // Each tool's own illustration (same one its page and the home teaser use);
  // tools without a page entry borrow their group's art.
  const art = TOOL_PAGES[tool.slug]?.art ?? fallback;
  return (
    <Link
      href={tool.href}
      data-tool-search={`${tool.title} ${tool.desc}`.toLowerCase()}
      className="wash group flex items-center gap-4 p-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-4"
      style={{ ["--tint" as string]: PALETTE_TINT[art.palette] }}
    >
      <span className="relative shrink-0 sm:block">
        <GeoArt
          motif={art.motif}
          palette={art.palette}
          label={TOOL_PAGES[tool.slug]?.art.label}
          className="art-frame h-16 w-20 sm:aspect-[16/8] sm:h-auto sm:w-full"
        />
        {tool.premium && (
          <span className="absolute -top-1.5 -right-1.5 sm:top-2.5 sm:right-2.5 rounded-full bg-[var(--warn)] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] text-[#1a1200] shadow-sm">
            Premium
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1 flex flex-col sm:px-2 sm:pb-2 sm:pt-4">
        <span className="block font-display text-[17px] sm:text-lg text-[var(--ink)]">{tool.title}</span>
        <span className="mt-0.5 sm:mt-2 text-[13px] sm:text-[14px] text-[var(--ink-muted)] leading-relaxed line-clamp-2 sm:line-clamp-none sm:flex-1">{tool.desc}</span>
        <span className="tint-text hidden sm:inline-flex mt-4 items-center gap-1.5 text-[13px] font-semibold">
          {tool.premium ? "Open tool" : "Try it free"} <IconArrowRight size={13} />
        </span>
      </span>
      <IconArrowRight size={17} className="sm:hidden shrink-0 text-[var(--ink-faint)]" />
    </Link>
  );
}

export default function ToolsPage() {
  const bySlug = new Map(FREE_TOOLS.map((t) => [t.slug, t]));
  const grouped = new Set(GROUPS.flatMap((g) => g.slugs));
  // Career tools live on the Talent page, not in the business tools hub.
  const rest = FREE_TOOLS.filter((t) => !grouped.has(t.slug) && TOOL_PAGES[t.slug]?.audience !== "career");
  const groups = [
    ...GROUPS.map((g) => ({ ...g, tools: g.slugs.map((s) => bySlug.get(s)).filter((t): t is FreeTool => Boolean(t)) })),
    ...(rest.length ? [{ title: "More tools", intro: "", slugs: [], tools: rest }] : []),
  ];

  return (
    <div className="bg-[var(--page)]">
      <section className="relative isolate overflow-hidden pt-32 pb-12 lg:pt-40">
        <HeroTexture />
        <div className="shell max-w-4xl">
          <p className="eyebrow mb-6">Free tools</p>
          <h1 className="h-display">Useful tools, whether or not you ever hire us.</h1>
          <p className="lead mt-6 max-w-2xl">
            {FREE_TOOLS.filter((t) => TOOL_PAGES[t.slug]?.audience !== "career").length} tools for founders and small businesses. No sign-up.
          </p>
          <ToolSearch total={groups.reduce((n, g) => n + g.tools.length, 0)} />
          <nav aria-label="Tool categories" className="mt-4 flex flex-wrap gap-2">
            {groups.map((g) => (
              <a
                key={g.title}
                href={`#${g.title.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-4 text-[13px] text-[var(--ink-muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
              >
                {g.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {groups.map((g, i) => (
        <Fragment key={g.title}>
        <section
          data-tool-group
          id={g.title.toLowerCase().replace(/[^a-z]+/g, "-")}
          className={[
            "scroll-mt-24 py-16",
            i % 2 === 0 ? "bg-[var(--surface)] border-y border-[var(--border)]" : "",
          ].join(" ")}
        >
          <div className="shell">
            <div className="mb-10 flex items-center gap-5 sm:gap-7">
              <GeoArt
                motif={GROUP_ART[i % GROUP_ART.length].motif}
                palette={GROUP_ART[i % GROUP_ART.length].palette}
                label={GROUP_ART[i % GROUP_ART.length].label}
                className="art-frame h-16 w-24 shrink-0 sm:h-24 sm:w-36"
              />
              <div className="max-w-2xl">
                <h2 className="h-section">{g.title}</h2>
                {g.intro && <p className="mt-2 text-[15px] text-[var(--ink-muted)]">{g.intro}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.tools.map((t) => <ToolCard key={t.slug} tool={t} fallback={GROUP_ART[i % GROUP_ART.length]} />)}
            </div>
          </div>
        </section>
        {i === 0 && (
          <div data-tool-extra>
          <CtaBand
            palette="violet"
            motif="pay"
            artLabel="Fixed quote"
            title="Want a fixed price, not a range?"
            line="Send what the tools told you. We'll turn it into a quote."
            primary={{ label: "Get a fixed quote", href: "/quote?from=Free%20tools" }}
            secondary={{ whatsapp: "Hi TechBuddy! I used your free tools and want a quote." }}
          />
          </div>
        )}
        </Fragment>
      ))}

      {HAS_SUPABASE && (
      <section className="py-16">
        <div className="shell">
          <div className="card p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <h2 className="font-display text-xl text-[var(--ink)]">Unlock premium tools with points</h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-muted)]">Earn points by watching short sponsored videos. No subscription.</p>
            </div>
            <Link href="/store" className="btn-ghost h-11 px-6 text-[13px] shrink-0">
              Visit the store <IconArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
      )}

      <HomeFinalCTA />
    </div>
  );
}
