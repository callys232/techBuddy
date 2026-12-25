import type { Metadata } from "next";
import { FreeAudit } from "@/components/sections/FreeAudit";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";
import { decodeAnswers } from "@/lib/toolShare";

const BASE: Metadata = {
  title: "Free Website Audit — Instant Security, SEO & Speed Check",
  description:
    "Enter your website and get an instant, free audit: SSL and security, Google search and link previews, broken links, heavy images, and Google's own mobile speed score. No sign-up.",
  keywords: [
    "free website audit", "website checker", "free SEO audit",
    "website speed test", "check my website", "ssl checker", "free tech audit",
  ],
  openGraph: {
    title: "Free Website Audit — Instant Security, SEO & Speed Check | TechBuddy",
    description: "Instant, free: security, search, broken links, image weight and Google's mobile speed score. No sign-up.",
  },
};

const WHAT_WE_CHECK = [
  { title: "Security", body: "HTTPS, SSL certificate expiry, the http-to-https redirect and security headers." },
  { title: "Search & sharing", body: "Title, description, main heading, sitemap, and how your link looks when shared on WhatsApp." },
  { title: "Speed", body: "Google's PageSpeed score on phone and desktop, real-visitor data where Google has it, heavy images and compression." },
  { title: "Works for everyone", body: "Mobile setup, broken links, insecure files and image descriptions." },
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return toolMetadata("free-audit", BASE, await searchParams);
}

export default async function FreeAuditPage({ searchParams }: Props) {
  const sp = await searchParams;
  const raw = decodeAnswers<{ url?: unknown }>(sp.r)?.url;
  const shared = typeof raw === "string" && /^https?:\/\/[^\s]+$/i.test(raw) && raw.length < 500 ? raw : null;

  return (
    <ToolShell slug="free-audit" wide>
      <FreeAudit shared={shared} />

      <div className="mx-auto mt-16 max-w-4xl">
        <h2 className="h-section">What the check covers</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {WHAT_WE_CHECK.map((item, i) => (
            <li key={item.title} className="card-quiet flex gap-4 p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-2)] font-mono text-[12px] text-[var(--brand)]">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-semibold text-[var(--ink)]">{item.title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-muted)]">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </ToolShell>
  );
}
