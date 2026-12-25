"use client";

import { useState } from "react";
import { IconAlertTriangle, IconCircleCheck, IconInfoCircle } from "@tabler/icons-react";
import { checkCompany, fmtNaira, type CompanyInput } from "@/lib/tax/nigeria";
import { MoneyInput, Stat, Toggle } from "@/components/tools/MoneyInput";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";
import { useRememberedInputs, isObj } from "@/lib/rememberInputs";
import { cleanCompanyAnswers } from "@/lib/tax/answers";

const START: CompanyInput = { turnover: 0, fixedAssets: 0, profit: 0, professionalServices: false };

const VERDICT = {
  small: { icon: IconCircleCheck, tone: "text-[var(--good)]", title: "You look like a small company", body: "Small companies pay 0% company income tax and no development levy. You still need to register, keep records and file a return every year." },
  "small-check": { icon: IconInfoCircle, tone: "text-[var(--warn)]", title: "Probably a small company, but check", body: "The approved copy of the Act sets the turnover limit at ₦100 million, but some published versions say ₦50 million. With turnover between the two, confirm with a tax adviser before relying on the exemption." },
  "not-small": { icon: IconAlertTriangle, tone: "text-[var(--bad)]", title: "Not a small company", body: "Company income tax is 30% of profit, plus a 4% development levy on assessable profit." },
} as const;

export function SmallBusinessTaxCheck({ shared }: { shared?: CompanyInput | null }) {
  const [form, setForm] = useState<CompanyInput>(shared ?? START);
  const [checked, setChecked] = useState(!!shared);
  useRememberedInputs("small-business-tax", form, setForm, (raw) => (isObj(raw) ? cleanCompanyAnswers(raw) : null), !!shared);
  const set = <K extends keyof CompanyInput>(k: K) => (v: CompanyInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const r = checkCompany(form);
  const v = VERDICT[r.verdict];
  const Icon = v.icon;

  return (
    <div className="space-y-10">
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setChecked(true); }}>
        <MoneyInput label="Turnover in your last financial year" value={form.turnover} onChange={set("turnover")} hint="Total sales before any costs." />
        <MoneyInput label="Total fixed assets" value={form.fixedAssets} onChange={set("fixedAssets")} hint="Equipment, vehicles, property and similar, at their value in your accounts." />
        <MoneyInput label="Profit for the year (optional)" value={form.profit} onChange={set("profit")} hint="Used to estimate the tax if you don't qualify." />
        <Toggle
          label="We provide professional services"
          hint="Law, accounting, consulting, engineering and similar firms are excluded from small-company status."
          checked={form.professionalServices}
          onChange={set("professionalServices")}
        />
        <button type="submit" className="btn-primary h-12 w-full px-7 text-[15px] sm:w-auto">Check my business</button>
      </form>

      <div className="space-y-5 lg:sticky lg:top-24" aria-live="polite">
        {!checked ? (
          <div className="card-quiet p-6 text-[14px] text-[var(--ink-muted)]">
            Fill in your figures and press <strong className="text-[var(--ink)]">Check my business</strong>. Nothing is sent anywhere.
          </div>
        ) : (
          <div className="card space-y-4 p-6">
            <p className={`flex items-center gap-2 font-display text-lg font-bold ${v.tone}`}><Icon size={20} /> {v.title}</p>
            <p className="text-[14px] text-[var(--ink-muted)]">{v.body}</p>
            {r.reasons.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-[13.5px] text-[var(--ink)]">
                {r.reasons.map((x) => <li key={x}>{x}</li>)}
              </ul>
            )}
            {r.verdict === "not-small" && form.profit > 0 && (
              <div className="grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-4">
                <Stat label="Company income tax" value={fmtNaira(r.cit)} sub="30% of profit" />
                <Stat label="Development levy" value={fmtNaira(r.developmentLevy)} sub="4% of profit" />
                <div className="col-span-2"><Stat big label="Estimated total" value={fmtNaira(r.total)} sub="for the year, before any allowances" /></div>
              </div>
            )}
            <p className="border-t border-[var(--border)] pt-4 text-[12.5px] text-[var(--ink-faint)]">
              VAT is separate: it stays at 7.5%, and whether you must charge it depends on your turnover. This is a guide, not tax advice.
            </p>
          </div>
        )}
      </div>

    </div>
      {checked && (
        <div>
          <ResultActions
            tool="small-business-tax-check"
            answers={form}
            shareText={`Is your business a "small company" under Nigeria's 2026 tax rules? Check yours:`}
            summary={{ verdict: v.title, turnover: form.turnover, fixedAssets: form.fixedAssets, estimatedTax: Math.round(r.total) }}
            selections={form as unknown as Record<string, unknown>}
            primary={{
              label: "Want your books and invoices to keep you compliant automatically?",
              hint: "We build invoicing and bookkeeping tools for Nigerian businesses. Free call.",
              href: quoteHref({ from: "Small Business Tax Check", note: `${v.title}. Turnover ${fmtNaira(form.turnover)}.` }),
            }}
            next={[
              { label: "Add or remove 7.5% VAT", hint: "VAT Calculator & Receipt", href: "/tools/vat-receipt-maker" },
              { label: "Check your prices make money", hint: "Profit Margin Calculator", href: "/tools/profit-margin-calculator" },
            ]}
            onReset={() => { setForm(START); setChecked(false); }}
          />
        </div>
      )}
    </div>
  );
}
