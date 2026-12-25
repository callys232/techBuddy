import Link from "next/link";
import { IconArrowRight, IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import { HeroTexture } from "@/components/layout/HeroTexture";
import { GeoArt, PALETTE_TINT } from "@/components/art/GeoArt";
import { getToolPage, TOOL_PAGES } from "@/content/toolPages";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://techbuddy.ng";

interface ToolShellProps {
  slug: string;
  children: React.ReactNode;
  /** Wider canvas for editors like the invoice or resume builders. */
  wide?: boolean;
}

/**
 * The shared page for every free tool: a short header, the tool near the top,
 * then how the numbers are worked out, FAQs and related tools. Emits
 * WebApplication, FAQPage and BreadcrumbList structured data.
 */
export function ToolShell({ slug, children, wide = false }: ToolShellProps) {
  const page = getToolPage(slug);
  const career = page.audience === "career";
  const parent = career ? { name: "Talent", href: "/talent" } : { name: "Free tools", href: "/tools" };
  const related = page.related.map((s) => TOOL_PAGES[s]).filter(Boolean);
  const url = `${SITE_URL}/tools/${slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: page.name,
      url,
      description: page.lead,
      applicationCategory: page.category,
      operatingSystem: "Any (runs in the browser)",
      offers: { "@type": "Offer", price: "0", priceCurrency: "NGN" },
      provider: { "@type": "Organization", name: "TechBuddy", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: parent.name, item: `${SITE_URL}${parent.href}` },
        { "@type": "ListItem", position: 3, name: page.name, item: url },
      ],
    },
  ];

  return (
    <div className="bg-[var(--page)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* ── Header: kept short so the tool starts on the first screen ── */}
      <section className="relative isolate overflow-hidden pt-24 pb-8 sm:pt-32 sm:pb-12">
        <HeroTexture />
        <div className="shell">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[13px] text-[var(--ink-faint)]">
            <Link href={parent.href} className="hover:text-[var(--ink)]">{parent.name}</Link>
            <IconChevronRight size={13} aria-hidden />
            <span className="text-[var(--ink-muted)]">{page.name}</span>
          </nav>
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="eyebrow mb-4">{page.eyebrow}</p>
              <h1 className="h-display">{page.title}</h1>
              <p className="lead mt-4">{page.lead}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {page.chips.map((c) => (
                  <li key={c} className="mono-tag">{c}</li>
                ))}
              </ul>
            </div>
            <GeoArt
              motif={page.art.motif}
              palette={page.art.palette}
              label={page.art.label}
              animate
              className="art-frame hidden aspect-[10/7] w-[300px] lg:block xl:w-[340px]"
            />
          </div>
        </div>
      </section>

      {/* ── The tool ── */}
      <section className="pb-[var(--section-y)]">
        <div className={`shell ${wide ? "" : "max-w-5xl"}`}>{children}</div>
      </section>

      {/* ── How it works + FAQ ── */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-[var(--section-y)]">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-4">How we work this out</p>
            <p className="text-[15px] leading-relaxed text-[var(--ink-muted)]">{page.method}</p>
            <p className="mt-4 font-mono text-[12px] text-[var(--ink-faint)]">Last checked: {page.updated}</p>
          </div>
          <div>
            <h2 className="h-section mb-6">Common questions</h2>
            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {page.faqs.map((f) => (
                <details key={f.q} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15.5px] font-medium text-[var(--ink)] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <IconChevronDown size={17} className="shrink-0 text-[var(--ink-faint)] transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-5 pr-8 text-[14.5px] leading-relaxed text-[var(--ink-muted)]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Related tools ── */}
      {related.length > 0 && (
        <section className="py-[var(--section-y)]">
          <div className="shell">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="h-section">{career ? "More for your job search" : "Try next"}</h2>
              <Link href={parent.href} className="hidden min-h-11 items-center gap-1.5 text-[14px] font-semibold text-[var(--brand)] sm:inline-flex">
                {career ? "Talent" : "All free tools"} <IconArrowRight size={14} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/tools/${r.slug}`}
                  className="wash flex items-center gap-4 p-4"
                  style={{ ["--tint" as string]: PALETTE_TINT[r.art.palette] }}
                >
                  <GeoArt motif={r.art.motif} palette={r.art.palette} label={r.art.label} className="art-frame h-14 w-20 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-semibold text-[var(--ink)]">{r.name}</span>
                    <span className="mt-0.5 line-clamp-2 block text-[13px] text-[var(--ink-muted)]">{r.title}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
