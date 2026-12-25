import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import { BlogContent, BlogList } from "@/components/sections/BlogContent";
import { PageHero } from "@/components/layout/PageHero";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { ALL_POSTS } from "@/mock/blog";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Blog — Practical guides for people building with software",
  description:
    "Plain-English guides on launching an MVP, taking payments, NDPR compliance, keeping your app online and choosing a tech stack. Written for founders and business owners.",
  keywords: [
    "how to build an MVP Nigeria", "Paystack integration guide", "NDPR compliance guide",
    "startup tech blog Africa", "choose a tech stack",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Practical guides for people building with software | TechBuddy Blog",
    description: "MVPs, payments, compliance and reliability, explained in plain English.",
  },
};

/** Jump straight to what the reader is trying to do. */
const GOALS = [
  { label: "Launch an MVP", href: "/blog?category=startup-tech" },
  { label: "Pass NDPR compliance", href: "/blog?category=security" },
  { label: "Stop outages", href: "/blog?category=devops" },
  { label: "Pick a tech stack", href: "/blog?category=web-dev" },
];

export default function BlogPage() {
  return (
    <div className="bg-[var(--page)]">
      <PageHero
        art={{ motif: "quarters", palette: "sun", label: "Guides & notes" }}
        eyebrow={`Blog · ${ALL_POSTS.length} guides`}
        title={<>Straight answers to the questions <span className="text-[var(--brand)]">founders actually ask.</span></>}
        lead="How much an MVP should cost, how to take payments properly, what NDPR really requires. Written in plain English, from the work we do every week."
      />

      {/* ── Goal shortcuts ────────────────────────────────────────────── */}
      <div className="shell -mt-6 sm:-mt-10 mb-10">
        <p className="mb-3 text-[13px] font-semibold text-[var(--ink-muted)]">I want to…</p>
        <div className="swipe-row swipe-chips flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Link
              key={g.label}
              href={g.href}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-[14px] font-medium text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
            >
              {g.label}
            </Link>
          ))}
        </div>
      </div>

      <RevealSection>
        <section className="pb-[var(--section-y)]">
          <div className="shell">
            <Suspense fallback={<BlogList />}>
              <BlogContent />
            </Suspense>
          </div>
        </section>
      </RevealSection>

      {/* ── Pointer to the news feed (it has its own page) ─────────────── */}
      <section className="pb-[var(--section-y)]">
        <div className="shell">
          <Link
            href="/news"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 hover:border-[var(--brand)]/50 transition-colors"
          >
            <span>
              <span className="block font-display text-xl text-[var(--ink)]">Want the day&apos;s tech headlines?</span>
              <span className="mt-1 block text-[14px] text-[var(--ink-muted)]">
                African and global tech news in one feed, updated every 30 minutes.
              </span>
            </span>
            <IconArrowRight size={20} className="shrink-0 text-[var(--brand)] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
