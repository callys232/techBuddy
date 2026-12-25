import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeSituations } from "@/components/home/HomeSituations";
import { HomeProcess } from "@/components/home/HomeProcess";
import { ScopingWeek } from "@/components/home/ScopingWeek";
import { HomePromises } from "@/components/home/HomePromises";
import { HomeFinalCTA } from "@/components/home/HomeFinalCTA";
import { FounderSection, ProofSection } from "@/components/home/HomeProof";
import { ToolsTeaser } from "@/components/sections/ToolsTeaser";
import { FAQSection } from "@/components/sections/FAQSection";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { FAQS } from "@/mock/faqs";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: { absolute: "TechBuddy — Software that makes running your business easier" },
  description:
    "Websites, apps, payment systems and automations for founders and growing businesses. Fixed price before we start, a working demo every week, and you own the code.",
  keywords: [
    "software development company Nigeria", "hire app developer",
    "MVP development", "Paystack integration", "WhatsApp business bot",
    "business automation", "website redesign",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "TechBuddy — Software that makes running your business easier",
    description:
      "Tell us what's slowing your business down. We'll build the software that fixes it — fixed price, weekly demos, you own the code.",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <HomeHero />
      <HomeSituations />
      <ProofSection />
      {/* How it works, then what we promise, then the low-risk way to start:
          one call to action at the end of that story instead of one per section. */}
      <RevealSection><HomeProcess /></RevealSection>
      <HomePromises />
      <FounderSection />
      <RevealSection delay={0.05}><ScopingWeek /></RevealSection>
      <RevealSection delay={0.05}><ToolsTeaser /></RevealSection>
      <RevealSection delay={0.05}><FAQSection /></RevealSection>
      <HomeFinalCTA />
    </>
  );
}
