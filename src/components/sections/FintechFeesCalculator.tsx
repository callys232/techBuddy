"use client";

import { useId, useRef, useState } from "react";
import { useRememberedInputs, isObj, num, oneOf } from "@/lib/rememberInputs";
import { useRouter } from "next/navigation";
import { IconCheck, IconBrandWhatsapp, IconAlertCircle, IconTrendingDown, IconExternalLink, IconRefresh } from "@tabler/icons-react";
import type { FeeRate } from "@/lib/feeRates";
import { feeFor } from "@/lib/feeMath";
import { captureToolLead, submitToolLead } from "@/lib/captureToolLead";
import { validateEmail } from "@/lib/validate";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { waHref } from "@/lib/site";
import { MobileResultBar } from "@/components/tools/MobileResultBar";


function fmt(n: number) {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

function FieldError({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <span className="flex items-center gap-1 text-[11px] text-rose-400 mt-1">
      <IconAlertCircle size={11} className="shrink-0" />{msg}
    </span>
  );
}

export function FintechFeesCalculator({ rates }: { rates: FeeRate[] }) {
  const router   = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const emailId  = useId();

  const [amount,      setAmount]      = useState(50_000);
  const [cardType,    setCardType]    = useState<"local" | "intl">("local");
  const [txPerMonth,  setTxPerMonth]  = useState(200);
  useRememberedInputs(
    "fintech-fees",
    { amount, cardType, txPerMonth },
    (s) => { setAmount(s.amount); setCardType(s.cardType); setTxPerMonth(s.txPerMonth); },
    (raw) => {
      if (!isObj(raw)) return null;
      const a = num(raw.amount, 0, 1e12), t = num(raw.txPerMonth, 0, 1e9);
      const c = oneOf(raw.cardType, ["local", "intl"] as const);
      return a != null && t != null && c ? { amount: a, cardType: c, txPerMonth: t } : null;
    },
  );
  const [email,       setEmail]       = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [emailError,  setEmailError]  = useState<string | null>(null);
  const [captured,    setCaptured]    = useState(false);
  const [capBusy,     setCapBusy]     = useState(false);

  const fees = rates.map((p) => ({
    provider: p,
    perTx: feeFor(p, amount, cardType),
  }));
  const cheapest = fees.reduce((a, b) => (b.perTx < a.perTx ? b : a), fees[0]);
  const priciest = fees.reduce((a, b) => (b.perTx > a.perTx ? b : a), fees[0]);
  const monthlySavings = (priciest.perTx - cheapest.perTx) * txPerMonth;
  const tie = Math.abs(priciest.perTx - cheapest.perTx) < 0.5;
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

  const selectionsSummary = () => ({ amount, cardType, txPerMonth });
  const resultSummary = () => ({
    cheapest: cheapest.provider.name,
    cheapestFee: Math.round(cheapest.perTx),
    priciestFee: Math.round(priciest.perTx),
    monthlySavings: Math.round(monthlySavings),
  });

  const checkEmail = (): boolean => {
    const err = validateEmail(email);
    setEmailError(err);
    setEmailTouched(true);
    if (err) {
      emailRef.current?.focus();
      emailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return !err;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkEmail() || capBusy) return;
    setCapBusy(true);
    const { emailed } = await submitToolLead({ tool: "fintech-fees-calculator", source: "email-capture", email, selections: selectionsSummary(), result: resultSummary() });
    if (emailed) setCaptured(true);
    else { setEmailTouched(true); setEmailError("We couldn't email it right now. Try again in a few minutes, or copy the page link."); }
    setCapBusy(false);
  };

  const handleQuote = () => {
    captureToolLead({ tool: "fintech-fees-calculator", source: "quote-click", email: validateEmail(email) ? undefined : email, selections: selectionsSummary(), result: resultSummary() });
    router.push(`/quote?service=${encodeURIComponent("Fintech & Payments")}`);
  };

  const handleWhatsApp = () => {
    captureToolLead({ tool: "fintech-fees-calculator", source: "whatsapp-click", email: validateEmail(email) ? undefined : email, selections: selectionsSummary(), result: resultSummary() });
    const msg = [
      `Hi TechBuddy! Fintech Fees Calculator result:`,
      `Amount: ${fmt(amount)} (${cardType === "local" ? "local card" : "international card"})`,
      tie ? `Both cost about ${fmt(cheapest.perTx)}/tx` : `Cheapest: ${cheapest.provider.name} at ${fmt(cheapest.perTx)}/tx`,
      `At ${txPerMonth} tx/month, that's ${fmt(monthlySavings)} saved vs ${priciest.provider.name}.`,
      `I'd like help integrating payments.`,
    ].join("\n");
    window.open(waHref(msg), "_blank");
  };

  const isEmailValid = !validateEmail(email);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start [&>*]:min-w-0">

      {/* ── Left: inputs ─────────────────────────────────────────────────── */}
      <div className="space-y-8">

        <div>
          <p className="font-heading font-semibold text-[var(--ink)] mb-3">Transaction amount</p>
          <input
            type="range" min={1000} max={2_000_000} step={1000}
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
          <p className="font-heading font-semibold text-[var(--ink)] mb-3">Card type</p>
          <div className="grid grid-cols-2 gap-2.5">
            {(["local", "intl"] as const).map((ct) => (
              <button key={ct} type="button" onClick={() => setCardType(ct)}
                className={[
                  "rounded-xl border px-4 py-3 text-sm font-medium text-left transition-all active:scale-[0.97]",
                  cardType === ct
                    ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                    : "border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                ].join(" ")}>
                {ct === "local" ? "Local (Verve/Naira card)" : "International (Visa/Mastercard)"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-heading font-semibold text-[var(--ink)] mb-3">Transactions per month</p>
          <input
            type="range" min={1} max={5000} step={1}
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
        <div className="grid sm:grid-cols-2 gap-4">
          {fees.map(({ provider, perTx }) => (
            <div key={provider.id}
              className={[
                "rounded-xl border p-5",
                !tie && provider.id === cheapest.provider.id ? "border-emerald-500/40 bg-emerald-500/5" : "border-[var(--border)]",
              ].join(" ")}>
              <div className="flex items-center justify-between mb-2">
                <p className="font-heading font-bold text-[var(--ink)]">{provider.name}</p>
                {!tie && provider.id === cheapest.provider.id && (
                  <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wide rounded-full bg-emerald-500/15 text-emerald-500 px-2 py-0.5">
                    <IconTrendingDown size={10} />Cheaper
                  </span>
                )}
              </div>
              <p className="font-display text-2xl font-extrabold text-[var(--ink)]">{fmt(perTx)}</p>
              <p className="text-xs text-[var(--ink-faint)] mt-1">
                per transaction{provider.vatOnFee > 0 && perTx > 0 ? ` + ${fmt(perTx * provider.vatOnFee)} VAT` : ""}
              </p>
              <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-muted)]">{provider.summary}</p>
              <a href={provider.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-[11px] text-[var(--ink-faint)] hover:text-[var(--brand)]">
                {provider.status === "live" ? <IconRefresh size={11} /> : null}
                {provider.status === "live" ? `Read from ${new URL(provider.sourceUrl).hostname} on ${fmtDate(provider.checkedAt)}` : `Checked ${fmtDate(provider.checkedAt)}. Live page unavailable`}
                <IconExternalLink size={11} />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right: result card ──────────────────────────────────────────────── */}
      <MobileResultBar targetId="tool-result" label={tie ? "Fees" : `Cheapest: ${cheapest.provider.name}`} value={tie ? "About the same" : `${fmt(Math.max(0, monthlySavings))} saved / month`} />
      <div id="tool-result" className="card p-6 sticky top-24 scroll-mt-24 space-y-5">
        <div>
          <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.25em] mb-4">
            Monthly savings
          </p>
          <p className="font-display text-3xl font-extrabold text-[var(--ink)] leading-none mb-1">
            {tie ? "About the same" : fmt(Math.max(0, monthlySavings))}
          </p>
          <p className="text-xs text-[var(--ink-faint)] mt-1">
            {tie ? `Both charge about ${fmt(cheapest.perTx)} per transaction at this amount` : `using ${cheapest.provider.name} over ${priciest.provider.name} at ${txPerMonth.toLocaleString()} tx/month`}
          </p>
          <CurrencyApprox ngn={Math.max(0, monthlySavings)} className="block text-xs text-[var(--ink-faint)] mt-1.5" />
        </div>

        <div className="space-y-2 text-xs text-[var(--ink-faint)]">
          <div className="flex justify-between">
            <span>{cheapest.provider.name} — per tx</span>
            <span>{fmt(cheapest.perTx)}</span>
          </div>
          <div className="flex justify-between">
            <span>{priciest.provider.name} — per tx</span>
            <span>{fmt(priciest.perTx)}</span>
          </div>
          <div className="border-t border-[var(--border)] pt-2 flex justify-between font-semibold text-[var(--ink)]/70">
            <span>{cheapest.provider.name} — monthly total</span>
            <span>{fmt(cheapest.perTx * txPerMonth)}</span>
          </div>
        </div>

        {/* Email */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--page)] p-4">
          {captured ? (
            <div className="flex items-center gap-2 text-sm text-emerald-400">
              <IconCheck size={15} />
              <span>Sent to {email} — check your inbox.</span>
            </div>
          ) : (
            <form onSubmit={handleEmailSubmit} noValidate>
              <label htmlFor={emailId} className="block text-xs font-semibold text-[var(--ink)]/70 mb-2">
                Your email <span className="text-[var(--brand)]">*</span>
                <span className="font-normal text-[var(--ink-faint)] ml-1">(optional) — get a copy</span>
              </label>
              <div className="flex gap-2">
                <div className="flex-1 min-w-0">
                  <input
                    id={emailId} ref={emailRef} type="email" value={email}
                    onChange={(e) => { setEmail(e.target.value); if (emailTouched) setEmailError(validateEmail(e.target.value)); }}
                    onBlur={() => { setEmailTouched(true); setEmailError(validateEmail(email)); }}
                    placeholder="you@company.ng"
                    className={[
                      "w-full rounded-lg border bg-[var(--surface)] px-3 py-2 text-xs text-[var(--ink)]",
                      "placeholder:text-[var(--ink-faint)] focus:outline-none focus:ring-1 transition-colors",
                      emailTouched && emailError
                        ? "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20"
                        : isEmailValid && emailTouched
                        ? "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20"
                        : "border-[var(--border)] focus:border-[var(--brand)] focus:ring-[var(--brand)]/20",
                    ].join(" ")}
                  />
                  <FieldError msg={emailTouched ? emailError : null} />
                </div>
                <button type="submit" disabled={capBusy}
                  className="rounded-lg bg-[var(--brand)] px-3 py-2 text-xs font-semibold text-[var(--page)] hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0 self-start">
                  {capBusy ? "…" : "Send"}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-[10px] text-[var(--ink-faint)] leading-relaxed">
          Fees as each provider publishes them, read from their pricing pages and refreshed daily. VAT is shown where the provider states it; your account may have a negotiated rate.
        </p>

        <div className="space-y-2">
          <button type="button" onClick={handleQuote} className="btn-primary h-11 text-sm w-full">
            Get help integrating payments →
          </button>
          <button type="button" onClick={handleWhatsApp}
            className="flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--ink-muted)] hover:border-[#25D366] hover:text-[#25D366] transition-all w-full">
            <IconBrandWhatsapp size={14} />
            Send this to WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
