import type { Metadata } from "next";
import { NameGenerator } from "@/components/sections/NameGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Free Business Name Generator — AI Names + Domain Check",
  description:
    "Describe your business idea and get 12 AI-generated name ideas with an instant .com / .ng / .io availability check. Free, instant, no sign-up.",
  keywords: [
    "business name generator", "startup name generator",
    "AI business name ideas", "domain name checker",
    "company name generator Nigeria",
  ],
  openGraph: {
    title: "Free Business Name Generator — AI Names | TechBuddy",
    description: "Describe your idea, get 12 AI name ideas with an instant domain availability check.",
  },
};

export const metadata: Metadata = toolMetadata("name-generator", BASE);

export default function NameGeneratorPage() {
  return (
    <ToolShell slug="name-generator">
      <NameGenerator />
    </ToolShell>
  );
}
