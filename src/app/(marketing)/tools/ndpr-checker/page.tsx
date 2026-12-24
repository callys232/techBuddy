import type { Metadata } from "next";
import { NDPRChecker } from "@/components/sections/NDPRChecker";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanNDPRAnswers } from "@/lib/toolAnswers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "NDPR Compliance Checker — How Compliant Is Your Nigerian Product?",
  description:
    "Answer 16 questions and get an instant NDPR compliance score, gap analysis with legal context, and priority actions. Built specifically for Nigerian businesses and startups.",
  keywords: [
    "NDPR compliance Nigeria", "data protection Nigeria checker",
    "NITDA compliance audit", "Nigerian data privacy self-assessment",
    "NDPR gap analysis", "data protection officer Nigeria",
  ],
  openGraph: {
    title: "Free NDPR Compliance Checker | TechBuddy Africa",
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
