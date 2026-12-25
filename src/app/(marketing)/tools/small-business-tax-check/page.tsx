import type { Metadata } from "next";
import { SmallBusinessTaxCheck } from "@/components/sections/SmallBusinessTaxCheck";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanCompanyAnswers } from "@/lib/tax/answers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Small Company Tax Check \u2014 Do You Qualify for 0% Company Tax in Nigeria?",
  description:
    "Check if your business counts as a small company under the Nigeria Tax Act 2025 (0% company income tax, no development levy), or estimate the 30% CIT and 4% levy if not.",
  keywords: ["small company tax nigeria", "0% cit nigeria", "nigeria tax act small business", "development levy calculator", "company income tax nigeria 2026"],
  openGraph: {
    title: "Small Company Tax Check | TechBuddy",
    description: "Do you qualify for 0% company income tax under Nigeria's 2026 rules?",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("small-business-tax-check", BASE, await searchParams);
}

export default async function SmallBusinessTaxCheckPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanCompanyAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="small-business-tax-check">
      <SmallBusinessTaxCheck shared={shared} />
    </ToolShell>
  );
}
