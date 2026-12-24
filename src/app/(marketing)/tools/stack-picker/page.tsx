import type { Metadata } from "next";
import { StackPicker } from "@/components/sections/StackPicker";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanStackAnswers } from "@/lib/toolAnswers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Tech Stack Picker — Best Stack for Your Product",
  description:
    "Answer 4 questions and get a recommended production tech stack for your web app, mobile app or SaaS — built on what actually ships in fast-growing and emerging markets.",
  keywords: [
    "best tech stack 2026", "what stack should I use",
    "Next.js vs Django", "React Native vs Flutter",
    "tech stack for startup",
  ],
  openGraph: {
    title: "Tech Stack Picker — Best Stack for Your Product | TechBuddy",
    description: "4 questions. One recommended production stack, based on what actually ships in fast-growing markets.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("stack-picker", BASE, await searchParams);
}

export default async function StackPickerPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanStackAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="stack-picker">
      <StackPicker shared={shared} />
    </ToolShell>
  );
}
