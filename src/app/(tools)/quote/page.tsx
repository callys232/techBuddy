import type { Metadata } from "next";
import { QuoteWizard, type QuotePrefill } from "@/components/sections/QuoteWizard";
import { SCOPE_FEATURES } from "@/mock/quote";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Reads what a free tool passed along (?from=&note=&budget=&features=). */
function readPrefill(sp: Record<string, string | string[] | undefined>): QuotePrefill | null {
  const from = one(sp.from)?.slice(0, 40);
  const note = one(sp.note)?.slice(0, 280);
  const budget = Number(one(sp.budget));
  // Tools name features their own way ("Payment integration"); match them to
  // the quote form's list ("Payments") on the first few letters.
  const features = (one(sp.features) ?? "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .flatMap((t) => SCOPE_FEATURES.filter((f) => t.includes(f.toLowerCase().slice(0, 5))));
  if (!from && !note && !Number.isFinite(budget) && !features.length) return null;
  return {
    from: from || undefined,
    note: note || undefined,
    budget: Number.isFinite(budget) && budget > 0 ? budget : undefined,
    features: [...new Set(features)],
  };
}

export const metadata: Metadata = {
  alternates: { canonical: "/quote" },
  title: "Get a Free Quote",
  description: "Tell us what's slowing you down. Four short steps, about two minutes, and a real reply within a working day.",
};

export default async function QuotePage({ searchParams }: Props) {
  const prefill = readPrefill(await searchParams);
  return (
    <div className="min-h-screen bg-[var(--page)] flex flex-col items-center px-[var(--container-px)] pt-24 pb-16 sm:pt-32 sm:pb-[var(--section-y)]">
      <div className="w-full max-w-2xl">
        <div className="mb-8 sm:mb-10 sm:text-center">
          <p className="eyebrow mb-3 sm:justify-center">Free · No commitment</p>
          <h1 className="h-display">Tell us what&apos;s slowing you down.</h1>
          <p className="mt-3 text-[15px] text-[var(--ink-muted)]">
            Four short steps, about two minutes. A real person replies within a working day.
          </p>
        </div>
        <QuoteWizard prefill={prefill} />
      </div>
    </div>
  );
}
