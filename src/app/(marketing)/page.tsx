import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { StatsBar } from "@/components/sections/StatsBar";
import { WorkflowTransformation } from "@/components/sections/WorkflowTransformation";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { ToolsTeaser } from "@/components/sections/ToolsTeaser";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FAQS } from "@/mock/faqs";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { CTAStrip } from "@/components/sections/CTAStrip";
import { AmbientCursorGlow } from "@/components/ui/AmbientCursorGlow";
import { OG_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "Stop Losing Customers to Manual Work & Slow Tech | TechBuddy",
  description:
    "Start with your business pain point—missed WhatsApp leads, payment verification, manual workflows, or an unbuilt app. Try our free tools or let TechBuddy build the solution.",
  keywords: [
    "digital product studio", "software agency",
    "mobile app development", "fintech developer",
    "whatsapp bot builder", "Paystack Flutterwave integration",
    "software development company Nigeria", "Lagos software developer",
    "AI development Nigeria", "fintech app development",
  ],
  openGraph: {
    images: [OG_IMAGE],
    title: "From Business Pain Point to Working Software | TechBuddy",
    description:
      "Pick the bottleneck slowing your business down—test a free tool in 30 seconds or let our engineers ship the full solution.",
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
      <AmbientCursorGlow />
      {/* 1. Start with the user's pain point → instant matched solution */}
      <Hero />
      {/* 2. Quick credibility strip */}
      <StatsBar />
      {/* 3. Before (manual grind) vs. After (automated solution) */}
      <RevealSection delay={0.05}><WorkflowTransformation /></RevealSection>
      {/* 4. Done-for-you solutions grouped by the bottleneck they remove */}
      <RevealSection delay={0.05}><ServicesGrid /></RevealSection>
      {/* 5. Self-serve free tools — solve your first problem in 30 seconds */}
      <RevealSection delay={0.05}><ToolsTeaser /></RevealSection>
      {/* 6. Proof from real clients */}
      <RevealSection delay={0.05}><TestimonialsSection /></RevealSection>
      {/* 7. Straight answers & clear finish line */}
      <RevealSection delay={0.05}><FAQSection /></RevealSection>
      <RevealSection delay={0.05}><CTAStrip /></RevealSection>
    </>
  );
}
