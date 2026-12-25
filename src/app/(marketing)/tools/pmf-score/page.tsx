import type { Metadata } from "next";
import { PMFScorer } from "@/components/sections/PMFScorer";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanPMFAnswers } from "@/lib/toolAnswers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Product-Market Fit Score — Do You Have PMF?",
  description:
    "10 questions on retention, organic growth, engagement, and revenue signals. Get an honest PMF score, a breakdown by dimension, and the single most important action to take this week.",
  keywords: [
    "product market fit test", "PMF score calculator",
    "do I have product market fit", "startup PMF test",
    "Sean Ellis PMF survey online",
  ],
  openGraph: {
    title: "Product-Market Fit Score — Do You Have PMF? | TechBuddy",
    description: "10 questions on retention and growth. An honest PMF score and the one thing to fix this week.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("pmf-score", BASE, await searchParams);
}

export default async function PmfScorePage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanPMFAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="pmf-score">
      <PMFScorer shared={shared} />
    </ToolShell>
  );
}
