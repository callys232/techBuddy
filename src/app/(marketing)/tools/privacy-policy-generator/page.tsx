import type { Metadata } from "next";
import { PrivacyPolicyGenerator } from "@/components/sections/PrivacyPolicyGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "NDPA Privacy Policy Generator \u2014 Free Template for Nigerian Businesses",
  description:
    "Answer a few questions and get a plain-English privacy policy aligned with the Nigeria Data Protection Act 2023. Copy it or download it. Free.",
  keywords: ["privacy policy generator nigeria", "ndpa privacy policy template", "ndpr privacy policy", "data protection policy nigeria", "free privacy policy"],
  openGraph: {
    title: "NDPA Privacy Policy Generator | TechBuddy",
    description: "A plain-English privacy policy aligned with the Nigeria Data Protection Act.",
  },
};

export const metadata: Metadata = toolMetadata("privacy-policy-generator", BASE);

export default function PrivacyPolicyGeneratorPage() {
  return (
    <ToolShell slug="privacy-policy-generator">
      <PrivacyPolicyGenerator />
    </ToolShell>
  );
}
