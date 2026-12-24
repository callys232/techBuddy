import type { Metadata } from "next";
import { TimelineEstimator } from "@/components/sections/TimelineEstimator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { decodeAnswers } from "@/lib/toolShare";
import { cleanTimelineSelections } from "@/mock/timeline";
import { cleanCostSelection } from "@/lib/toolChain";

const BASE: Metadata = {
  title: "Project Timeline Estimator — How Long Will My Build Take?",
  description:
    "Get a realistic, phase-by-phase development timeline based on your project type, features, team readiness and integrations. Built from real project delivery data.",
  keywords: [
    "how long to build an app", "software development timeline",
    "project timeline estimator", "MVP timeline estimator",
    "web app development time",
  ],
  openGraph: {
    title: "How Long Will Your Build Take? | TechBuddy",
    description: "Phase-by-phase timeline estimation, scoped in 5 questions.",
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("timeline-estimator", BASE, await searchParams);
}

export default async function TimelineEstimatorPage({ searchParams }: Props) {
  const sp = await searchParams;
  const shared = cleanTimelineSelections(decodeAnswers(sp.r));
  // Answers carried over from the Cost Estimator (?type=&features=).
  const carried = cleanCostSelection({ type: sp.type, features: sp.features });
  const initial = carried.type ? { projectTypes: [carried.type], features: carried.features ?? [] } : null;
  return (
    <ToolShell slug="timeline-estimator">
      <TimelineEstimator shared={shared} initial={initial} />
    </ToolShell>
  );
}
