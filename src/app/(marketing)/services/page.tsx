import type { Metadata } from "next";
import Link from "next/link";
import { ArtStrip } from "@/components/art/GeoArt";
import { PricingCard } from "@/components/ui/PricingCard";
import { ServicesContent } from "@/components/sections/ServicesContent";
import { PRICING_TIERS } from "@/mock/services";
import { HeroTexture } from "@/components/layout/HeroTexture";
import { RevealSection } from "@/components/ui/ScrollReveal";

export const metadata: Metadata = {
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
            Every service starts with a free call and ends with you owning the
            result. Prices below are starting points — you get an exact,
            fixed quote before any work begins.
          </p>
          <p className="mt-5 text-[14px] text-[var(--ink-muted)]">
            Not sure which you need?{" "}
            <Link href="/#idea" className="link-underline font-semibold">Start from your situation</Link>
            {" "}or{" "}
            <Link href="/quote" className="link-underline font-semibold">describe it in a quote request</Link>.
          </p>
          <ArtStrip className="mx-auto mt-12 max-w-5xl" />
        </div>
      </section>

      <RevealSection>
      <section className="px-[var(--container-px)] pb-16">
        <ServicesContent />
      </section>
      </RevealSection>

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
