"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconBrandWhatsapp, IconTrendingDown } from "@tabler/icons-react";
import { FEE_PROVIDERS, computeProviderFee } from "@/mock/tools";
import { captureToolLead } from "@/lib/captureToolLead";
import { validateContact } from "@/lib/validate";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { MobileResultBar } from "@/components/ui/MobileResultBar";
import { SimpleContactCapture } from "@/components/ui/SimpleContactCapture";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

function fmt(n: number) {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

const QUICK_AMOUNTS = [10_000, 50_000, 250_000, 1_000_000];

export function FintechFeesCalculator() {
  const router = useRouter();

  const [amount, setAmount] = useState(50_000);
  const [cardType, setCardType] = useState<"local" | "intl">("local");
  const [txPerMonth, setTxPerMonth] = useState(200);
  const [contact, setContact] = useState("");
  const [captured, setCaptured] = useState(false);
  const [capBusy, setCapBusy] = useState(false);

  const fees = FEE_PROVIDERS.map((p) => ({
    provider: p,
    perTx: computeProviderFee(p, amount, cardType),
  }));
  const cheapest = fees.reduce((a, b) => (b.perTx < a.perTx ? b : a), fees[0]);
  const priciest = fees.reduce((a, b) => (b.perTx > a.perTx ? b : a), fees[0]);
  const monthlySavings = (priciest.perTx - cheapest.perTx) * txPerMonth;

  const selectionsSummary = () => ({ amount, cardType, txPerMonth });
  const resultSummary = () => ({
    cheapest: cheapest.provider.name,
    cheapestFee: Math.round(cheapest.perTx),
    priciestFee: Math.round(priciest.perTx),
    monthlySavings: Math.round(monthlySavings),
  });

  const hasValidContact = !validateContact(contact);

  const handleSaveContact = async (value: string) => {
    setCapBusy(true);
    captureToolLead({
      tool: "fintech-fees-calculator",
      source: "email-capture",
      email: value,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    await new Promise((r) => setTimeout(r, 350));
    setCaptured(true);
    setCapBusy(false);
  };

  const handleQuote = () => {
    captureToolLead({
      tool: "fintech-fees-calculator",
      source: "quote-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    router.push(`/quote?service=${encodeURIComponent("Fintech & Payments")}`);
  };

  const handleWhatsApp = () => {
    captureToolLead({
      tool: "fintech-fees-calculator",
      source: "whatsapp-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    const msg = [
      `Hi TechBuddy! Fintech Fees Calculator result:`,
      `• Amount: ${fmt(amount)} (${cardType === "local" ? "local card" : "international card"})`,
      `• Cheapest: ${cheapest.provider.name} at ${fmt(cheapest.perTx)}/tx`,
      `• At ${txPerMonth} tx/month, that saves ${fmt(Math.max(0, monthlySavings))}/mo vs ${priciest.provider.name}.`,
      hasValidContact ? `• My Contact: ${contact.trim()}` : null,
      `I'd like help integrating automated payment links & instant transfer verification.`,
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div>
      <MobileResultBar
        label={`Cheaper: ${cheapest.provider.name}`}
        value={`Saves ${fmt(Math.max(0, monthlySavings))}/mo`}
        sublabel={`${fmt(cheapest.perTx)}/tx vs ${fmt(priciest.perTx)}/tx`}
        targetId="fintech-fees-result"
        actionLabel="Integrate"
      />

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 items-start">
        {/* ── Left: 3 simple inputs ──────────────────────────────────────── */}
        <div className="space-y-8">
          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">1</span>
              Average transaction amount
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={[
                    "rounded-full border px-3 py-1 text-xs font-semibold transition-all",
                    amount === preset
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/40",
                  ].join(" ")}
                >
                  {fmt(preset)}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={1000}
              max={2_000_000}
              step={1000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              aria-label="Transaction amount"
              className="w-full accent-[var(--brand)]"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-[var(--ink-faint)]">₦1k</span>
              <span className="font-display text-xl font-extrabold text-[var(--brand)]">{fmt(amount)}</span>
              <span className="text-xs text-[var(--ink-faint)]">₦2M</span>
            </div>
          </div>

          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">2</span>
              Card type
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(["local", "intl"] as const).map((ct) => (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setCardType(ct)}
                  className={[
                    "rounded-xl border px-4 py-3 text-sm font-medium text-left transition-all active:scale-[0.97]",
                    cardType === ct
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                  ].join(" ")}
                >
                  {ct === "local" ? "Local (Verve / Naira card)" : "International (Visa / Mastercard)"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">3</span>
              Transactions per month
            </p>
            <input
              type="range"
              min={1}
              max={5000}
              step={1}
              value={txPerMonth}
              onChange={(e) => setTxPerMonth(Number(e.target.value))}
              aria-label="Transactions per month"
              className="w-full accent-[var(--brand)]"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-[var(--ink-faint)]">1</span>
              <span className="font-display text-xl font-extrabold text-[var(--brand)]">{txPerMonth.toLocaleString()}</span>
              <span className="text-xs text-[var(--ink-faint)]">5,000</span>
            </div>
          </div>

          {/* Side-by-side comparison */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {fees.map(({ provider, perTx }) => (
              <div
                key={provider.id}
                className={[
                  "rounded-xl border p-4 sm:p-5 bg-[var(--surface)]",
                  provider.id === cheapest.provider.id ? "border-emerald-500/45 bg-emerald-500/5" : "border-[var(--border)]",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-1 mb-2 flex-wrap">
                  <p className="font-heading font-bold text-sm sm:text-base text-[var(--ink)]">{provider.name}</p>
                  {provider.id === cheapest.provider.id && (
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wide rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5">
                      <IconTrendingDown size={10} />
                      Cheaper
                    </span>
                  )}
                </div>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)]">{fmt(perTx)}</p>
                <p className="text-xs text-[var(--ink-muted)] mt-1">per transaction</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: result card ─────────────────────────────────────────── */}
        <div id="fintech-fees-result" className="card p-5 sm:p-6 sticky top-32 scroll-mt-32 space-y-5">
          <div>
            <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em] font-semibold mb-3">
              Monthly savings
            </p>
            <p className="font-display text-3xl font-extrabold text-[var(--ink)] leading-none mb-1">
              {fmt(Math.max(0, monthlySavings))}
            </p>
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              using {cheapest.provider.name} over {priciest.provider.name} at {txPerMonth.toLocaleString()} tx/month
            </p>
            <CurrencyApprox ngn={Math.max(0, monthlySavings)} className="block text-xs text-[var(--ink-faint)] mt-1.5" />
          </div>

          <div className="space-y-2 text-xs text-[var(--ink-muted)]">
            <div className="flex justify-between">
              <span>{cheapest.provider.name} — per tx</span>
              <span>{fmt(cheapest.perTx)}</span>
            </div>
            <div className="flex justify-between">
              <span>{priciest.provider.name} — per tx</span>
              <span>{fmt(priciest.perTx)}</span>
            </div>
            <div className="border-t border-[var(--border)] pt-2 flex justify-between font-semibold text-[var(--ink)]">
              <span>{cheapest.provider.name} — monthly total</span>
              <span>{fmt(cheapest.perTx * txPerMonth)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <button type="button" onClick={handleQuote} className="btn-primary h-11 text-sm w-full">
              Integrate payments →
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/8 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366]/15 transition-all w-full"
            >
              <IconBrandWhatsapp size={16} />
              Send result on WhatsApp
            </button>
          </div>

          <SimpleContactCapture
            value={contact}
            onChange={setContact}
            onSubmit={handleSaveContact}
            captured={captured}
            busy={capBusy}
          />

          <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">
            Uses publicly listed 2026 Paystack &amp; Flutterwave rates. Confirm live rates with your provider before committing.
          </p>
        </div>
      </div>
    </div>
  );
}
