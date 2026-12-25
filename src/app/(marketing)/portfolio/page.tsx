import type { Metadata } from "next";
import { HeroTexture } from "@/components/layout/HeroTexture";
import { PortfolioContent } from "@/components/sections/PortfolioContent";
import { HomeFinalCTA } from "@/components/home/HomeFinalCTA";

export const metadata: Metadata = {
  alternates: { canonical: "/portfolio" },
  title: "Our work — how we approach real business problems",
  description:
    "Concept builds across fintech, logistics, health, education and retail that show how TechBuddy designs software around real constraints.",
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Our work | TechBuddy",
    description: "Concept builds that show how we design software around real business problems.",
  },
};

export default function PortfolioPage() {
  return (
    <div className="bg-[var(--page)]">
      <section className="relative isolate overflow-hidden pt-32 pb-12 lg:pt-40">
        <HeroTexture shapes="sky" />
        <div className="shell max-w-4xl">
          <p className="eyebrow mb-6">Our work</p>
          <h1 className="h-display">See how we&apos;d approach a problem like yours.</h1>
          <p className="lead mt-6 max-w-2xl">
            Concept builds, not client work. Outcomes shown are design targets,
            not measured results.
          </p>
        </div>
      </section>
      <section className="pb-[var(--section-y)]">
        <div className="shell">
          <PortfolioContent />
        </div>
      </section>
      <HomeFinalCTA />
    </div>
  );
}
