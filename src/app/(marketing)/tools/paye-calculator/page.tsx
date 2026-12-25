import type { Metadata } from "next";
import { PayeCalculator } from "@/components/sections/PayeCalculator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanPayeAnswers } from "@/lib/tax/answers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "PAYE Calculator Nigeria 2026 \u2014 Take-Home Pay Under the New Tax Rules",
  description:
    "Work out your PAYE tax and take-home pay under the Nigeria Tax Act 2025 bands, with pension, NHF and rent relief, and see how it compares with the old rules. Free, instant.",
  keywords: ["paye calculator nigeria 2026", "nigeria tax act 2025 calculator", "take home pay calculator nigeria", "new tax bands nigeria", "rent relief calculator"],
  openGraph: {
    title: "PAYE Calculator Nigeria 2026 | TechBuddy",
    description: "Take-home pay under Nigeria's 2026 tax bands, with pension, NHF and rent relief.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("paye-calculator", BASE, await searchParams);
}

export default async function PayeCalculatorPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanPayeAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="paye-calculator">
      <PayeCalculator shared={shared} />
    </ToolShell>
  );
}
