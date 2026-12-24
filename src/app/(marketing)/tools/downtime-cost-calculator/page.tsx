import type { Metadata } from "next";
import { DowntimeCostCalculator } from "@/components/sections/DowntimeCostCalculator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Downtime Cost Calculator — What an Outage Actually Costs You",
  description:
    "See what an hour of downtime costs your business — revenue at risk plus team productivity loss, modelled by business type. Free, instant.",
  keywords: [
    "downtime cost calculator", "cost of downtime", "uptime sla calculator",
    "cost of an outage", "website downtime cost",
  ],
  openGraph: {
    title: "Downtime Cost Calculator — What an Outage Costs | TechBuddy",
    description: "See what an hour of downtime costs in lost revenue and productivity, modelled by business type.",
  },
};

export const metadata: Metadata = toolMetadata("downtime-cost-calculator", BASE);

export default function DowntimeCostCalculatorPage() {
  return (
    <ToolShell slug="downtime-cost-calculator">
      <DowntimeCostCalculator />
    </ToolShell>
  );
}
