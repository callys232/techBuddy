import type { Metadata } from "next";
import { CoverLetterGenerator } from "@/components/sections/CoverLetterGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Free Cover Letter Generator — AI-Written, Ready to Send",
  description:
    "Tell us the role and your strengths — get a tailored, ready-to-send cover letter in seconds. Download as PDF. Free, no sign-up. Pairs perfectly with Resume Maker.",
  keywords: [
    "free cover letter generator", "AI cover letter",
    "cover letter maker", "cover letter template",
    "job application letter generator",
  ],
  openGraph: {
    title: "Free AI Cover Letter Generator | TechBuddy",
    description: "Tell us the role and your strengths — get a tailored, ready-to-send cover letter in seconds.",
  },
};

export const metadata: Metadata = toolMetadata("cover-letter-generator", BASE);

export default function CoverLetterGeneratorPage() {
  return (
    <ToolShell slug="cover-letter-generator">
      <CoverLetterGenerator />
    </ToolShell>
  );
}
