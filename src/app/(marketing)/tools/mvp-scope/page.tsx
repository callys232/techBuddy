import type { Metadata } from "next";
import { MVPScopeGenerator } from "@/components/sections/MVPScopeGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { cleanMVPAnswers } from "@/lib/toolAnswers";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "MVP Scope Generator — What Should I Build in Phase 1?",
  description:
    "Tell us about your product idea and answer 8 questions. We'll generate a prioritised Phase 1 feature list, Phase 2 roadmap, and what NOT to build — for founders anywhere.",
  keywords: [
    "MVP feature list", "what to build in MVP",
    "startup MVP scope generator", "product roadmap generator",
    "Phase 1 features startup",
  ],
  openGraph: {
    title: "MVP Scope Generator — What To Build First | TechBuddy",
    description: "8 questions. A prioritised Phase 1 feature list. What to build, what to cut, and what to do next.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("mvp-scope", BASE, await searchParams);
}

export default async function MvpScopePage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanMVPAnswers(decodeAnswers(sp.r));
  return (
    <ToolShell slug="mvp-scope">
      <MVPScopeGenerator shared={shared} />
    </ToolShell>
  );
}
