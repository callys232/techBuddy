import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import { ArtStrip } from "@/components/art/GeoArt";
import { PricingCard } from "@/components/ui/PricingCard";
import { ServicesContent } from "@/components/sections/ServicesContent";
import { PRICING_TIERS } from "@/mock/services";
import { HeroTexture } from "@/components/layout/HeroTexture";
import { RevealSection } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "What we build — websites, apps, payments & automation",
  description:
    "Websites, mobile apps, payment integrations, WhatsApp automation, AI tools, audits and maintenance — each scoped around the problem you need solved, with a fixed price before we start.",
  keywords: [
    "web development", "mobile app development",
    "fintech integration", "DevOps engineering",
    "React Next.js development", "cloud infrastructure",
    "security audit",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "What we build | TechBuddy",
    description:
      "Websites, apps, payments and automation — scoped around your problem, priced before we start.",
  },
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[var(--page)]">
      <section className="relative isolate overflow-hidden px-[var(--container-px)] py-[var(--section-y)] text-center">
        <HeroTexture />
        <div className="pt-16">
          <p className="eyebrow mb-5">What we build</p>
          <h1 className="h-display max-w-3xl mx-auto">
            Pick the problem. We&apos;ll handle every layer of the fix.
          </h1>
          <p className="lead mt-6 max-w-2xl mx-auto">
            Starting prices below. You get a fixed quote before any work begins.
          </p>
          <ArtStrip className="mx-auto mt-12 max-w-5xl" />
        </div>
      </section>

      <RevealSection>
      <section className="px-[var(--container-px)] pb-16">
        <ServicesContent />
      </section>
      </RevealSection>

      <CtaBand
        palette="jam"
        motif="quarters"
        artLabel="Free advice"
        title="Not sure which you need?"
        line="Describe the problem. We'll tell you what fits."
        primary={{ label: "Describe your problem", href: "/quote" }}
        secondary={{ label: "Start from your situation", href: "/#idea" }}
      />

      <RevealSection delay={0.05}>
      <section className="px-[var(--container-px)] py-[var(--section-y)]">
        <div className="text-center mb-12">
          <p className="eyebrow mb-4">After launch</p>
          <h2 className="h-section">Keep it running while you run the business</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-3 max-w-5xl mx-auto">
          {PRICING_TIERS.map((tier) => (
            <PricingCard key={tier.tier} {...tier} />
          ))}
        </div>
      </section>
      </RevealSection>
    </div>
  );
}
