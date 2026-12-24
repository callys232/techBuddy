import type { Metadata } from "next";
import { FreeAuditForm } from "@/components/sections/FreeAuditForm";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Free Tech Audit — Performance, Security & SEO Review",
  description:
    "Submit your website or app URL and our engineers will manually audit performance, security headers, SEO, code quality and accessibility — delivered as a written report within 48 hours, free.",
  keywords: [
    "free website audit", "free app security audit",
    "website performance check", "free SEO audit",
    "free tech audit",
  ],
  openGraph: {
    title: "Free Tech Audit — Performance, Security & SEO | TechBuddy",
    description: "Submit your URL — get a manual engineer review of performance, security and SEO within 48 hours.",
  },
};

const WHAT_YOU_GET = [
  { title: "Speed", body: "How fast your pages load on a mid-range phone and a slow connection, and what's slowing them down." },
  { title: "Security basics", body: "HTTPS setup, security headers and anything obviously exposed." },
  { title: "Search visibility", body: "Titles, descriptions, link previews, sitemap and whether search engines can read your pages." },
  { title: "The main journey", body: "Whether a new visitor can find what they need and contact you or buy without friction." },
  { title: "Accessibility", body: "Colour contrast, keyboard use and labels — the basics that help every visitor." },
];

export const metadata: Metadata = toolMetadata("free-audit", BASE);

export default function FreeAuditPage() {
  return (
    <ToolShell slug="free-audit" wide>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 [&>*]:min-w-0">
        <div>
          <h2 className="h-section">What we check</h2>
          <ul className="mt-6 space-y-5">
            {WHAT_YOU_GET.map((item, i) => (
              <li key={item.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] font-mono text-[12px] text-[var(--brand)]">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-semibold text-[var(--ink)]">{item.title}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-muted)]">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <FreeAuditForm />
        </div>
      </div>
    </ToolShell>
  );
}
