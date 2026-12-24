import { Fragment } from "react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import { HeroTexture } from "@/components/layout/HeroTexture";
import Link from "next/link";
import { TOOL_PAGES } from "@/content/toolPages";
import { GeoArt, PALETTE_TINT, type ArtMotif, type ArtPalette } from "@/components/art/GeoArt";
import { IconArrowRight } from "@tabler/icons-react";
import { FREE_TOOLS, type FreeTool } from "@/mock/tools";
import { HomeFinalCTA } from "@/components/home/HomeFinalCTA";

export const metadata: Metadata = {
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
    slugs: ["invoice-generator", "fintech-fees-calculator", "whatsapp-bot-builder", "qr-code-generator", "name-generator", "business-plan-generator"],
  },
  {
    title: "Checking what you already have",
    intro: "Find out what's wrong with your site, code or compliance before it costs you.",
    slugs: ["free-audit", "premium-audit", "repo-health-scan", "ndpr-checker", "downtime-cost-calculator"],
  },
];

const GROUP_ART: { motif: ArtMotif; palette: ArtPalette }[] = [
  { motif: "stack", palette: "electric" },
  { motif: "pay", palette: "forest" },
  { motif: "rescue", palette: "jam" },
  { motif: "growth", palette: "sun" },
  { motif: "orbit", palette: "violet" },
];

function ToolCard({ tool, tint }: { tool: FreeTool; tint: string }) {
  return (
    <Link href={tool.href} className="wash p-6 flex flex-col" style={{ ["--tint" as string]: tint }}>
      <div className="flex items-start justify-between gap-3">
        <span className="icon-tile" aria-hidden>{tool.icon}</span>
        {tool.premium && (
          <span className="rounded-full border border-[var(--warn)]/40 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--warn)]">
            Premium
          </span>
        )}
      </div>
      <h3 className="mt-4 font-display text-lg text-[var(--ink)]">{tool.title}</h3>
      <p className="mt-2 text-[14px] text-[var(--ink-muted)] leading-relaxed flex-1">{tool.desc}</p>
      <span className="tint-text mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold">
        {tool.premium ? "Open tool" : "Try it free"} <IconArrowRight size={13} />
      </span>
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
          <nav aria-label="Tool categories" className="mt-8 flex flex-wrap gap-2">
            {groups.map((g) => (
              <a
                key={g.title}
                href={`#${g.title.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                className="rounded-full border border-[var(--border)] px-4 py-2 text-[13px] text-[var(--ink-muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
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
                className="art-frame h-16 w-24 shrink-0 sm:h-24 sm:w-36"
              />
              <div className="max-w-2xl">
                <h2 className="h-section">{g.title}</h2>
                {g.intro && <p className="mt-2 text-[15px] text-[var(--ink-muted)]">{g.intro}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.tools.map((t) => <ToolCard key={t.slug} tool={t} tint={PALETTE_TINT[GROUP_ART[i % GROUP_ART.length].palette]} />)}
            </div>
          </div>
        </section>
        {i === 0 && (
          <CtaBand
            palette="violet"
            motif="pay"
            title="Want a fixed price, not a range?"
            line="Send what the tools told you. We'll turn it into a quote."
            primary={{ label: "Get a fixed quote", href: "/quote?from=Free%20tools" }}
            secondary={{ whatsapp: "Hi TechBuddy! I used your free tools and want a quote." }}
          />
        )}
        </Fragment>
      ))}

      <section className="py-16">
        <div className="shell">
          <div className="card p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <h2 className="font-display text-xl text-[var(--ink)]">Unlock premium tools with points</h2>
              <p className="mt-1.5 text-[14px] text-[var(--ink-muted)]">Earn points as you use free tools. No subscription.</p>
            </div>
            <Link href="/store" className="btn-ghost h-11 px-6 text-[13px] shrink-0">
              Visit the store <IconArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <HomeFinalCTA />
    </div>
  );
}
