import type { Metadata } from "next";
import { CostEstimator } from "@/components/sections/CostEstimator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { decodeAnswers } from "@/lib/toolShare";
import { cleanCostSelection } from "@/lib/toolChain";
import { CurrencyBanner } from "@/components/ui/CurrencyBanner";
import { getUserLocation } from "@/lib/geo";

const BASE: Metadata = {
  title: "Project Cost Estimator — How Much Does a Website or App Cost?",
  description:
    "Instant cost estimates in Naira (with USD equivalents) for web apps, mobile apps, SaaS platforms and e-commerce stores — based on our published price ranges. Adjust for features and timeline.",
  keywords: [
    "app development cost", "website cost 2026",
    "how much does it cost to build an app",
    "software development cost Africa", "web app price estimator",
  ],
  openGraph: {
    title: "Project Cost Estimator — Website & App Pricing | TechBuddy",
    description: "Instant cost estimates in Naira and USD, based on our published price ranges. Adjust for features and timeline.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("cost-estimator", BASE, await searchParams);
}

const FROM_LABEL: Record<string, string> = { "mvp-scope": "MVP Scope", "timeline-estimator": "Timeline", "stack-picker": "Stack Picker" };

export default async function CostEstimatorPage({ searchParams }: Props) {
  const sp = await searchParams;
  const location = await getUserLocation();
  // A shared result (?r=) or answers carried over from another tool (?type=&features=).
  const shared = cleanCostSelection(decodeAnswers(sp.r));
  const carried = cleanCostSelection({ type: sp.type, features: sp.features });
  const initial = shared.type ? shared : carried.type ? carried : null;
  const from = typeof sp.from === "string" ? FROM_LABEL[sp.from] ?? null : null;
  return (
    <ToolShell slug="cost-estimator" wide>
      <div className="mb-6"><CurrencyBanner location={location} /></div>
      <CostEstimator initial={initial} carriedFrom={shared.type ? null : from} />
    </ToolShell>
  );
}
