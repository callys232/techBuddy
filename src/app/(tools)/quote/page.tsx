import type { Metadata } from "next";
import Link from "next/link";
import { QuoteWizard } from "@/components/sections/QuoteWizard";

export const metadata: Metadata = {
  title: "Get a Free Quote",
  description: "Tell us about your project and get a tailored quote in minutes.",
};

export default function QuotePage() {
  return (
    <div className="min-h-screen bg-[var(--page)] flex flex-col items-center justify-center px-[var(--container-px)] py-10 sm:py-[var(--section-y)] pb-24">
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)] transition-colors"
          >
            ← Back to TechBuddy
          </Link>
        </div>
        <div className="mb-8 sm:mb-10 text-center">
          <span className="font-mono text-xs sm:text-sm text-[var(--brand)] uppercase tracking-widest">
            Free · No commitment
          </span>
          <h1 className="mt-3 h-display">
            Tell Us About Your Project
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--ink-muted)]">
            4 quick steps — takes about 2 minutes.
          </p>
        </div>
        <QuoteWizard />
      </div>
    </div>
  );
}
