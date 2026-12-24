import type { Metadata } from "next";
import { PremiumAudit } from "@/components/sections/PremiumAudit";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Premium Audit Report — Instant Automated Site Audit | TechBuddy Premium",
  description:
    "An instant, automated deep-dive audit — security headers, SEO signals, performance and best practices — as a branded PDF report. TechBuddy Premium.",
  keywords: [
    "automated website audit", "security headers checker",
    "SEO audit tool", "website performance report",
  ],
  openGraph: {
    title: "Premium Audit Report — Instant Site Deep-Dive | TechBuddy",
    description: "Security headers, SEO signals, performance and best practices — as a branded PDF report.",
  },
};

export const metadata: Metadata = toolMetadata("premium-audit", BASE);

export default function PremiumAuditPage() {
  return (
    <ToolShell slug="premium-audit">
      <PremiumAudit />
    </ToolShell>
  );
}
