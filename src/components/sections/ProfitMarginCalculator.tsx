"use client";

import { useState } from "react";
import { fmtNaira, fmtPct, marginFromPrice, priceForMargin, VAT_RATE } from "@/lib/tax/nigeria";
import { cleanMarginAnswers, type MarginAnswers } from "@/lib/tax/answers";
import { useRememberedInputs, isObj } from "@/lib/rememberInputs";
import { MoneyInput, Stat } from "@/components/tools/MoneyInput";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";
import { MobileResultBar } from "@/components/tools/MobileResultBar";

const START: MarginAnswers = { mode: "price", cost: 7_000, price: 10_000, target: 30 };

export function ProfitMarginCalculator({ shared }: { shared?: MarginAnswers | null }) {
  const [form, setForm] = useState<MarginAnswers>(shared ?? START);
  useRememberedInputs("profit-margin", form, setForm, (raw) => (isObj(raw) ? cleanMarginAnswers(raw) : null), !!shared);
  const set = <K extends keyof MarginAnswers>(k: K) => (v: MarginAnswers[K]) => setForm((f) => ({ ...f, [k]: v }));

  const r = form.mode === "price" ? marginFromPrice(form.cost, form.price) : priceForMargin(form.cost, form.target / 100);
  const loss = r.profit < 0;
  const ready = r.cost > 0 && r.price > 0;

  return (
    <div className="space-y-10">
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
      <div className="space-y-6">
        <div role="radiogroup" aria-label="What do you want to work out?" className="grid grid-cols-2 gap-2.5">
          {([["price", "My margin at a price"], ["target", "The price for a margin"]] as const).map(([id, label]) => (
            <button key={id} type="button" role="radio" aria-checked={form.mode === id} onClick={() => set("mode")(id)}
              className={[
                "rounded-xl border px-4 py-3 text-left text-[14px] font-medium transition-all",
                form.mode === id ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]" : "border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50",
              ].join(" ")}>
              {label}
            </button>
          ))}
        </div>

        <MoneyInput label="What one item costs you" value={form.cost} onChange={set("cost")} hint="Buying or making it, plus packaging, delivery and payment fees for one sale." />
        {form.mode === "price" ? (
          <MoneyInput label="What you sell it for" value={form.price} onChange={set("price")} hint="Before VAT, if you charge it." />
        ) : (
          <div>
            <label htmlFor="target-margin" className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Margin you want: {form.target}%</label>
            <input id="target-margin" type="range" min={5} max={80} step={1} value={form.target} onChange={(e) => set("target")(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
            <div className="mt-1 flex justify-between text-[12px] text-[var(--ink-faint)]"><span>5%</span><span>80%</span></div>
          </div>
        )}
      </div>

      <MobileResultBar targetId="tool-result" label={form.mode === "target" ? "Sell it for" : "Your margin"} value={form.mode === "target" ? fmtNaira(r.price) : ready ? fmtPct(r.margin) : "—"} sub={`Profit ${fmtNaira(r.profit)} per sale`} />
      <div id="tool-result" className="card scroll-mt-24 space-y-5 p-6 lg:sticky lg:top-24" aria-live="polite">
        {form.mode === "target"
          ? <Stat big label="Sell it for" value={fmtNaira(r.price)} sub={`for a ${form.target}% margin`} />
          : <Stat big label="Your margin" value={ready ? fmtPct(r.margin) : "—"} sub={loss ? "You lose money on every sale." : "of the selling price is profit"} />}
        <div className="grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-5">
          <Stat label="Profit per sale" value={fmtNaira(r.profit)} />
          <Stat label="Markup" value={ready ? fmtPct(r.markup) : "—"} sub="profit as a share of cost" />
        </div>
        {ready && (
          <p className="border-t border-[var(--border)] pt-4 text-[13px] text-[var(--ink-muted)]">
            With 7.5% VAT added, the customer pays <strong className="text-[var(--ink)]">{fmtNaira(r.price * (1 + VAT_RATE))}</strong>. The VAT isn&apos;t yours: it goes to the tax office.
          </p>
        )}
      </div>

    </div>
      {ready && (
        <div>
          <ResultActions
            tool="profit-margin-calculator"
            answers={form}
            shareText={form.mode === "target" ? `To make a ${form.target}% margin I need to charge ${fmtNaira(r.price)}. Work out yours:` : `My profit margin is ${fmtPct(r.margin)}. Work out yours:`}
            summary={{ cost: r.cost, price: Math.round(r.price), profit: Math.round(r.profit), margin: fmtPct(r.margin), markup: fmtPct(r.markup) }}
            selections={form}
            primary={{
              label: "Selling online? Let's build a shop that shows margins on every order.",
              hint: "Online stores and order tools for Nigerian businesses. Free call.",
              href: quoteHref({ from: "Profit Margin Calculator", note: `Margin ${fmtPct(r.margin)} on ${fmtNaira(r.price)} price.` }),
            }}
            next={[
              { label: "Compare Paystack and Flutterwave fees", hint: "Fintech Fees Calculator", href: "/tools/fintech-fees-calculator" },
              { label: "Make a receipt with VAT", hint: "VAT Calculator & Receipt", href: "/tools/vat-receipt-maker" },
            ]}
            onReset={() => setForm(START)}
          />
        </div>
      )}
    </div>
  );
}
