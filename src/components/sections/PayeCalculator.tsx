"use client";

import { useState } from "react";
import { computePaye, fmtNaira, fmtPct, RENT_RELIEF_CAP, type PayeInput } from "@/lib/tax/nigeria";
import { MoneyInput, Stat, Toggle } from "@/components/tools/MoneyInput";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";
import { useRememberedInputs, isObj } from "@/lib/rememberInputs";
import { cleanPayeAnswers } from "@/lib/tax/answers";
import { MobileResultBar } from "@/components/tools/MobileResultBar";

const START: PayeInput = { basic: 250_000, housing: 100_000, transport: 50_000, other: 0, annualRent: 0, pension: true, nhf: false };

export function PayeCalculator({ shared }: { shared?: PayeInput | null }) {
  const [form, setForm] = useState<PayeInput>(shared ?? START);
  useRememberedInputs("paye", form, setForm, (raw) => (isObj(raw) ? cleanPayeAnswers(raw) : null), !!shared);
  const set = <K extends keyof PayeInput>(k: K) => (v: PayeInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const r = computePaye(form);
  const monthlyGross = r.annualGross / 12;
  const diff = r.old.annualTax - r.annualTax;

  return (
    <div className="space-y-10">
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
      <div className="space-y-6">
        <div>
          <p className="font-heading font-semibold text-[var(--ink)]">Monthly pay</p>
          <p className="mt-1 text-[13.5px] text-[var(--ink-muted)]">From your payslip or offer letter. Not sure of the split? Put everything in basic salary.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <MoneyInput label="Basic salary" value={form.basic} onChange={set("basic")} suffix="/ month" />
          <MoneyInput label="Housing allowance" value={form.housing} onChange={set("housing")} suffix="/ month" />
          <MoneyInput label="Transport allowance" value={form.transport} onChange={set("transport")} suffix="/ month" />
          <MoneyInput label="Other allowances" value={form.other} onChange={set("other")} suffix="/ month" hint="Meal, utility, leave allowance spread monthly, etc." />
        </div>

        <MoneyInput
          label="Rent you pay each year"
          value={form.annualRent}
          onChange={set("annualRent")}
          suffix="/ year"
          hint={`You get relief of 20% of your rent, up to ${fmtNaira(RENT_RELIEF_CAP)}. Declare it to your employer, and keep the tenancy agreement and receipts.`}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle label="Pension (8%)" hint="Your share, on basic + housing + transport. Tax-free." checked={form.pension} onChange={set("pension")} />
          <Toggle label="National Housing Fund (2.5%)" hint="Of basic. Now voluntary; tick it if your payslip shows it." checked={form.nhf} onChange={set("nhf")} />
        </div>
      </div>

      {/* ── Result ─────────────────────────────────────────────── */}
      <div className="space-y-5 lg:sticky lg:top-24">
        <MobileResultBar targetId="tool-result" label="Take-home pay" value={`${fmtNaira(r.monthlyNet)} / month`} sub={`PAYE ${fmtNaira(r.monthlyTax)} a month`} />
        <div id="tool-result" className="card scroll-mt-24 space-y-5 p-6" aria-live="polite">
          <Stat big label="Take-home pay" value={`${fmtNaira(r.monthlyNet)}`} sub="per month, after tax and deductions" />
          <div className="grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-5">
            <Stat label="PAYE tax" value={fmtNaira(r.monthlyTax)} sub="per month" />
            <Stat label="Tax rate" value={fmtPct(r.effectiveRate)} sub="of your gross pay" />
          </div>

          <dl className="space-y-2 border-t border-[var(--border)] pt-5 text-[13.5px]">
            {([
              ["Gross pay (year)", r.annualGross, true],
              ["Pension", -r.pension, false],
              ["Housing fund", -r.nhf, false],
              ["Rent relief", -r.rentRelief, false],
              ["Taxable income", r.taxable, true],
            ] as const).filter(([, v, always]) => always || v !== 0).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-[var(--ink-muted)]">{k}</dt>
                <dd className="font-medium text-[var(--ink)]">{v < 0 ? `− ${fmtNaira(-v)}` : fmtNaira(v)}</dd>
              </div>
            ))}
          </dl>

          {r.minimumWageEarner ? (
            <p className="rounded-xl bg-[var(--good)]/10 p-3 text-[13px] text-[var(--ink)]">Pay at or below the ₦70,000 national minimum wage is exempt from PAYE.</p>
          ) : r.slices.length > 0 && (
            <div className="border-t border-[var(--border)] pt-5">
              <p className="mb-2 text-[12.5px] uppercase tracking-wide text-[var(--ink-faint)]">How the tax is worked out (yearly)</p>
              <table className="w-full text-[13px]">
                <tbody>
                  {r.slices.map((s) => (
                    <tr key={s.from} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-1.5 text-[var(--ink-muted)]">{fmtNaira(s.taxed)} at {fmtPct(s.rate, 0)}</td>
                      <td className="py-1.5 text-right font-medium text-[var(--ink)]">{fmtNaira(s.tax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {r.annualGross > 0 && Math.abs(diff) >= 1 && (
            <p className="rounded-xl border border-[var(--border)] p-3 text-[13px] text-[var(--ink-muted)]">
              Under the 2025 rules you&apos;d have paid about <strong className="text-[var(--ink)]">{fmtNaira(r.old.annualTax / 12)}</strong> a month.
              {" "}The new rules {diff > 0 ? "save" : "cost"} you about <strong className="text-[var(--ink)]">{fmtNaira(Math.abs(diff) / 12)}</strong> a month.
            </p>
          )}
        </div>
      </div>

    </div>
      {r.annualGross > 0 && (
        <div>
          <ResultActions
            tool="paye-calculator"
            answers={form}
            shareText={`On ${fmtNaira(monthlyGross)} a month, my take-home pay under Nigeria's 2026 tax rules is ${fmtNaira(r.monthlyNet)}. Work out yours:`}
            summary={{ monthlyGross: Math.round(monthlyGross), monthlyTax: Math.round(r.monthlyTax), monthlyNet: Math.round(r.monthlyNet), effectiveRate: fmtPct(r.effectiveRate) }}
            selections={form as unknown as Record<string, unknown>}
            primary={{
              label: "Running payroll for a team? We can automate it.",
              hint: "Payslips, PAYE and pension worked out every month. Free call to scope it.",
              href: quoteHref({ from: "PAYE Calculator", note: `Interested in payroll automation. Checked PAYE on ${fmtNaira(monthlyGross)}/month.` }),
            }}
            next={[
              { label: "Is your business a small company?", hint: "Small Business Tax Check", href: "/tools/small-business-tax-check" },
              { label: "Budget for a new hire", hint: "Hire Rate Calculator", href: "/tools/hire-rate-calculator" },
            ]}
            onReset={() => setForm(START)}
          />
        </div>
      )}
    </div>
  );
}
