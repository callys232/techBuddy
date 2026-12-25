import type { Metadata } from "next";
import { ProfitMarginCalculator } from "@/components/sections/ProfitMarginCalculator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanMarginAnswers } from "@/lib/tax/answers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Profit Margin Calculator \u2014 Margin, Markup and the Right Selling Price",
  description:
    "Work out your profit margin and markup from cost and price, or the price you need for a target margin. With VAT shown. Free, in Naira.",
  keywords: ["profit margin calculator", "markup calculator naira", "selling price calculator", "how to price products nigeria", "margin vs markup"],
  openGraph: {
    title: "Profit Margin Calculator | TechBuddy",
    description: "Margin, markup and the selling price you need, in Naira.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("profit-margin-calculator", BASE, await searchParams);
}

export default async function ProfitMarginCalculatorPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanMarginAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="profit-margin-calculator">
      <ProfitMarginCalculator shared={shared} />
    </ToolShell>
  );
}
