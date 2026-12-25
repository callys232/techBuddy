import type { Metadata } from "next";
import { NDPRChecker } from "@/components/sections/NDPRChecker";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanNDPRAnswers } from "@/lib/toolAnswers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Nigeria Data Protection Checker (NDPA 2023, formerly NDPR) — Free Self-Assessment",
  description:
    "Answer 16 questions and get an instant score against the Nigeria Data Protection Act 2023 and the NDPC's GAID 2025, with your gaps and what to fix first. Built for Nigerian businesses and startups.",
  keywords: [
    "NDPR compliance Nigeria", "data protection Nigeria checker",
    "NDPA 2023 compliance", "NDPC compliance audit return", "Nigerian data privacy self-assessment",
    "NDPR gap analysis", "data protection officer Nigeria",
  ],
  openGraph: {
    title: "Free Nigeria Data Protection (NDPA) Checker | TechBuddy Africa",
    description: "16 questions. Instant compliance score. Specific gaps and what to do about them.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("ndpr-checker", BASE, await searchParams);
}

export default async function NdprCheckerPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanNDPRAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="ndpr-checker">
      <NDPRChecker shared={shared} />
    </ToolShell>
  );
}
