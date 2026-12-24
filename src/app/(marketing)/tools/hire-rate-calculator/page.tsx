import type { Metadata } from "next";
import { HireRateCalculator } from "@/components/sections/HireRateCalculator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Nigerian Tech Hire Rate Calculator — What to Budget by Role",
  description:
    "Typical monthly rates for frontend, backend, mobile, DevOps engineers, designers and PMs in the Lagos/Abuja tech market, by seniority. Free, instant.",
  keywords: [
    "nigeria developer salary", "lagos tech salary", "hire developer nigeria cost",
    "software engineer salary nigeria", "tech hiring budget nigeria",
  ],
  openGraph: {
    title: "Nigerian Tech Hire Rate Calculator | TechBuddy",
    description: "Typical monthly rates by role and seniority in the Lagos/Abuja tech market. Free, instant.",
  },
};

export const metadata: Metadata = toolMetadata("hire-rate-calculator", BASE);

export default function HireRateCalculatorPage() {
  return (
    <ToolShell slug="hire-rate-calculator">
      <HireRateCalculator />
    </ToolShell>
  );
}
