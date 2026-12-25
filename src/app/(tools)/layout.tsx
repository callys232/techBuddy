import Link from "next/link";
import { PageTransition } from "@/components/layout/PageTransition";
import { CatalystTechLogo } from "@/components/ui/Logo";

/** The quote flow keeps distractions out, but always shows where you are and a way back. */
export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="shell flex h-16 items-center justify-between">
          <Link href="/" aria-label="TechBuddy home" className="flex min-h-11 items-center">
            <CatalystTechLogo />
          </Link>
          <Link href="/" className="flex min-h-11 items-center text-[14px] text-[var(--ink-muted)] hover:text-[var(--ink)]">
            Back to site
          </Link>
        </div>
      </header>
      <PageTransition>{children}</PageTransition>
    </>
  );
}
