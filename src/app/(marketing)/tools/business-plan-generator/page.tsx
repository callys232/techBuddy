import type { Metadata } from "next";
import { BusinessPlanGenerator } from "@/components/sections/BusinessPlanGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "AI Business Plan Generator — Investor-Ready, in Minutes | TechBuddy Premium",
  description:
    "Turn your idea into a structured business plan — executive summary, market analysis, business model, go-to-market and financial summary — ready to share with investors. TechBuddy Premium.",
  keywords: [
    "AI business plan generator", "business plan template",
    "startup business plan generator", "investor pitch generator",
  ],
  openGraph: {
    title: "AI Business Plan Generator — Investor-Ready | TechBuddy",
    description: "Turn your idea into a structured plan — market analysis, business model, go-to-market, financials.",
  },
};

export const metadata: Metadata = toolMetadata("business-plan-generator", BASE);

export default function BusinessPlanGeneratorPage() {
  return (
    <ToolShell slug="business-plan-generator">
      <BusinessPlanGenerator />
    </ToolShell>
  );
}
