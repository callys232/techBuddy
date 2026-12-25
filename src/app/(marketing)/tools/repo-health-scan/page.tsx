import type { Metadata } from "next";
import { RepoHealthScan } from "@/components/sections/RepoHealthScan";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Repo Health Scan — Instant GitHub Repo Health Score",
  description:
    "Paste a public GitHub repo URL and get an instant health score on staleness, licensing, and issue backlog. Free, no sign-up.",
  keywords: [
    "github repo health check", "code health score", "open source audit tool",
    "is this repo maintained", "github repo checker",
  ],
  openGraph: {
    title: "Repo Health Scan — Instant GitHub Health Score | TechBuddy",
    description: "Paste a repo URL, get an instant score on staleness, licensing, and issue backlog. Free.",
  },
};

export const metadata: Metadata = toolMetadata("repo-health-scan", BASE);

export default function RepoHealthScanPage() {
  return (
    <ToolShell slug="repo-health-scan">
      <RepoHealthScan />
    </ToolShell>
  );
}
