import type { Metadata } from "next";
import { BuildVsBuyCalc } from "@/components/sections/BuildVsBuyCalc";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanBvBAnswers } from "@/lib/toolAnswers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Build vs Buy Calculator — Should You Build Custom or Use a SaaS Tool?",
  description:
    "Compare the 3-year total cost of building custom software against the best SaaS alternatives. Get a clear recommendation with break-even analysis — for 9 common business tool categories.",
  keywords: [
    "build vs buy software", "custom software vs SaaS",
    "should I build or buy software", "software ROI calculator",
    "CRM build or buy", "helpdesk build or buy",
  ],
  openGraph: {
    title: "Build vs Buy Calculator — Custom or SaaS? | TechBuddy",
    description: "Compare 3-year total cost of custom software vs the best SaaS alternatives, with break-even analysis.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("build-vs-buy", BASE, await searchParams);
}

export default async function BuildVsBuyPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanBvBAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="build-vs-buy">
      <BuildVsBuyCalc shared={shared} />
    </ToolShell>
  );
}
