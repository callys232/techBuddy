import type { Metadata } from "next";
import { HeroTexture } from "@/components/layout/HeroTexture";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { NewsFeed } from "@/components/sections/NewsFeed";
import { RevealSection } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  alternates: { canonical: "/news" },
  title: "Tech news — African and global headlines in one feed",
  description:
    "Live headlines from TechCrunch, BBC Technology, The Next Web, Techpoint Africa and Disrupt Africa, updated every 30 minutes. Filter by fintech, AI, startups and more.",
  keywords: [
    "african tech news", "nigeria tech news", "techpoint africa",
    "disrupt africa", "fintech news africa", "AI news africa",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Tech news — African and global | TechBuddy",
    description: "African and global tech headlines in one feed, updated every 30 minutes.",
  },
};

export default function NewsPage() {
  return (
    <div className="bg-[var(--page)]">
      {/* A feed page: short header, straight to the content */}
      <section className="relative isolate overflow-hidden pt-28 pb-8 sm:pt-36 sm:pb-12">
        <HeroTexture shapes="sun" />
        <div className="shell max-w-3xl">
          <p className="eyebrow mb-4">Live · updated every 30 minutes</p>
          <h1 className="h-display">Today in tech, from Lagos to San Francisco.</h1>
          <p className="lead mt-4">
            Headlines from TechCrunch, BBC, The Next Web, Techpoint Africa and Disrupt Africa, in one place.
          </p>
        </div>
      </section>

      <RevealSection>
        <section className="pb-[var(--section-y)]">
          <div className="shell">
            <NewsFeed />
          </div>
        </section>
      </RevealSection>

      <section className="pb-[var(--section-y)]">
        <div className="shell">
          <Link
            href="/blog"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 hover:border-[var(--brand)]/50 transition-colors"
          >
            <span>
              <span className="block font-display text-xl text-[var(--ink)]">Prefer depth over headlines?</span>
              <span className="mt-1 block text-[14px] text-[var(--ink-muted)]">
                Our guides on MVPs, payments, compliance and reliability.
              </span>
            </span>
            <IconArrowRight size={20} className="shrink-0 text-[var(--brand)] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
