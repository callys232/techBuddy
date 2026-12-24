"use client";

import { useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconCalculator } from "@tabler/icons-react";
import { EstimatorModal } from "@/components/ui/EstimatorModal";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";

const EXAMPLES = [
  { type: "Landing page",  note: "1–5 pages, enquiry form",          range: "₦200k – ₦500k", ngnMin: 200_000,   ngnMax: 500_000 },
  { type: "Web app / MVP", note: "Logins, dashboard, payments",      range: "₦900k – ₦4M",   ngnMin: 900_000,   ngnMax: 4_000_000 },
  { type: "Mobile app",    note: "iOS + Android from one codebase",  range: "₦1.5M – ₦6M",   ngnMin: 1_500_000, ngnMax: 6_000_000 },
  { type: "SaaS platform", note: "Multi-tenant, billing, admin",     range: "₦5M – ₦20M+",   ngnMin: 5_000_000, ngnMax: 20_000_000 },
];

export function HomeCostEstimator() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="py-[var(--section-y)]">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20 items-center">
          <div>
            <p className="eyebrow mb-4">No call needed</p>
            <h2 className="h-display">Roughly what will it cost?</h2>
            <p className="lead mt-5 max-w-md">
              Most agencies make you book a call before they&apos;ll mention a
              number. Pick your project type, features and timeline and get a
              Naira range in about a minute — no sign-up, no commitment.
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn-primary mt-8 h-12 px-7 text-[14px]"
            >
              <IconCalculator size={16} />
              Estimate my project
            </button>
            <p className="mt-4 text-[13px] text-[var(--ink-faint)]">
              Want an exact figure?{" "}
              <Link href="/quote" className="link-underline">Get a fixed quote</Link>
            </p>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink-faint)]">Typical ranges</span>
              <span className="text-[11px] text-[var(--ink-faint)]">Final price fixed before work starts</span>
            </div>
            <ul>
              {EXAMPLES.map((e) => (
                <li key={e.type} className="border-b border-[var(--border)] last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="group w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[color-mix(in_srgb,var(--brand)_5%,transparent)] transition-colors"
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] font-semibold text-[var(--ink)]">{e.type}</span>
                      <span className="block text-[13px] text-[var(--ink-faint)] mt-0.5">{e.note}</span>
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block font-display text-lg text-[var(--ink)] tabular-nums">{e.range}</span>
                      <CurrencyApprox ngn={e.ngnMin} ngnMax={e.ngnMax} className="block text-[11px] text-[var(--ink-faint)]" />
                    </span>
                    <IconArrowRight size={15} className="shrink-0 text-[var(--ink-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--brand)]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <EstimatorModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
