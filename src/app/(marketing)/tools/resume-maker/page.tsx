import type { Metadata } from "next";
import { ResumeMaker } from "@/components/sections/ResumeMaker";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Free Resume Maker — Build a Professional Resume in Minutes",
  description:
    "Create a polished, ATS-friendly resume online for free. Choose from three professional templates — Classic, Modern, or Minimal — fill in your details and download as a PDF instantly.",
  keywords: [
    "free resume maker",
    "resume builder online",
    "CV maker online free",
    "professional CV builder",
    "ATS resume builder",
    "download resume PDF free",
  ],
  openGraph: {
    title: "Free Resume Maker — ATS-Friendly PDF | TechBuddy",
    description: "Pick a template, fill in your details, and download a polished, ATS-friendly resume instantly.",
  },
};

export const metadata: Metadata = toolMetadata("resume-maker", BASE);

export default function ResumeMakerPage() {
  return (
    <ToolShell slug="resume-maker" wide>
      <ResumeMaker />
    </ToolShell>
  );
}
