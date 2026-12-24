"use client";

import { useState } from "react";
import { SharedBanner } from "@/components/tools/SharedBanner";
import { motion, AnimatePresence } from "framer-motion";
import { IconCheck } from "@tabler/icons-react";
import { BVB_CATEGORIES, BVB_QUESTIONS, computeBvB, type BvBCategory } from "@/mock/build-vs-buy";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";

const fmt = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

const TOTAL_STEPS = BVB_QUESTIONS.length;


function RecapChips({ answers }: { answers: Record<string, string> }) {
  const chips = BVB_QUESTIONS.slice(1)
    .filter((q) => answers[q.id] && q.type === "select")
    .map((q) => {
      const opt = q.options?.find((o) => o.id === answers[q.id]);
      return opt ? { label: q.question.split("?")[0].split(" ").slice(-3).join(" "), value: opt.label } : null;
    }).filter(Boolean);

  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mb-5">
      {chips.map((c) => c && (
        <span key={c.label} className="flex items-center gap-1.5 text-[11px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--ink)]/50">
          <span className="text-[var(--ink)]/30">{c.label}:</span>
          <span className="font-medium text-[var(--ink)]/75 max-w-[120px] truncate">{c.value}</span>
        </span>
      ))}
    </div>
  );
}

export function BuildVsBuyCalc({ shared = null }: { shared?: Record<string, string> | null }) {
  const sharedCat = shared ? BVB_CATEGORIES.find((c) => c.id === shared.category) ?? null : null;
  const [step,      setStep]     = useState(0);
  const [answers,   setAnswers]  = useState<Record<string, string>>(() => shared ?? {});
  const [selCat,    setSelCat]   = useState<BvBCategory | null>(sharedCat);
  const [result,    setResult]   = useState<ReturnType<typeof computeBvB> | null>(() => (shared && sharedCat ? computeBvB(shared, sharedCat) : null));

  const currentQ = BVB_QUESTIONS[step];
  const isLast   = step === BVB_QUESTIONS.length - 1;

  const select = (key: string, val: string) =>
    setAnswers((prev) => ({ ...prev, [key]: val }));

  const next = () => {
    if (currentQ?.type === "category-grid") {
      if (!selCat) return;
      select("category", selCat.id);
      setStep((s) => s + 1);
      return;
    }
    if (!answers[currentQ.id]) return;
    if (isLast) {
      if (!selCat) return;
      setResult(computeBvB(answers, selCat));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
    }
  };

  const back  = () => setStep((s) => Math.max(0, s - 1));
  const [viewingShared, setViewingShared] = useState(!!shared);
  const reset = () => { setViewingShared(false); setStep(0); setAnswers({}); setSelCat(null); setResult(null); };
  const canAdvance = currentQ?.type === "category-grid" ? !!selCat : !!answers[currentQ?.id ?? ""];

  /* ── Results ─────────────────────────────────────────────────────────── */
  if (result && selCat) {
    const { verdict, totalBuildCost, totalSaaSCost, monthlySaaS, cheapestSaaS, breakEvenMonths, years } = result;
    const winner = verdict === "buy" ? cheapestSaaS.name : verdict === "build" ? "Custom build" : "Depends";
    const verdictColors = { build: "text-sky-400", buy: "text-emerald-400", hybrid: "text-amber-400" };
    const verdictLabels = {
      build:  "Build it custom",
      buy:    `Buy — use ${cheapestSaaS.name}`,
      hybrid: "Lean toward buying, but evaluate",
    };

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {viewingShared && <SharedBanner onStart={reset} />}
        {/* Verdict card */}
        <div className="glass rounded-[var(--radius-card)] border border-[var(--border)] p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--brand)] mb-4">Our recommendation</p>
          <h2 className={`font-display text-3xl font-extrabold mb-1 ${verdictColors[verdict]}`}>
            {verdictLabels[verdict]}
          </h2>
          <p className="text-sm text-[var(--ink)]/45 mb-6">
            For {selCat.label} — over {years} year{years > 1 ? "s" : ""}
          </p>

          {/* Cost comparison */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className={`rounded-xl border p-5 ${verdict !== "buy" ? "border-sky-500/30 bg-sky-500/5" : "border-[var(--border)]"}`}>
              <p className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/40 mb-1">Build custom</p>
              <p className="font-display text-2xl font-extrabold text-[var(--ink)]">{fmt(totalBuildCost)}</p>
              <CurrencyApprox ngn={totalBuildCost} className="block text-[11px] text-[var(--ink-faint)]" />
              <p className="text-xs text-[var(--ink)]/35 mt-1">over {years} years (incl. maintenance)</p>
              <ul className="mt-3 space-y-1">
                {selCat.buildPros.map((p) => <li key={p} className="flex items-start gap-1.5 text-xs text-[var(--ink)]/55"><IconCheck size={10} className="text-sky-400 shrink-0 mt-0.5" />{p}</li>)}
              </ul>
            </div>
            <div className={`rounded-xl border p-5 ${verdict === "buy" ? "border-emerald-500/30 bg-emerald-500/5" : "border-[var(--border)]"}`}>
              <p className="font-mono text-xs uppercase tracking-wide text-[var(--ink)]/40 mb-1">Buy ({cheapestSaaS.name})</p>
              <p className="font-display text-2xl font-extrabold text-[var(--ink)]">{fmt(totalSaaSCost)}</p>
              <CurrencyApprox ngn={totalSaaSCost} className="block text-[11px] text-[var(--ink-faint)]" />
              <p className="text-xs text-[var(--ink)]/35 mt-1">
                {monthlySaaS === 0 ? "Free tier available" : `${fmt(monthlySaaS)}/mo × ${years * 12} months`}
              </p>
              <ul className="mt-3 space-y-1">
                {selCat.buyPros.map((p) => <li key={p} className="flex items-start gap-1.5 text-xs text-[var(--ink)]/55"><IconCheck size={10} className="text-emerald-400 shrink-0 mt-0.5" />{p}</li>)}
              </ul>
            </div>
          </div>

          {/* Break-even */}
          {breakEvenMonths && breakEvenMonths > 0 && monthlySaaS > 0 && (
            <p className="mt-4 text-sm text-[var(--ink)]/50 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              📊 Break-even: building becomes cheaper than {cheapestSaaS.name} after{" "}
              <strong className="text-[var(--ink)]">{breakEvenMonths} months</strong>
              {breakEvenMonths > 36
                ? " — buying is more economical at your timeline."
                : " — building makes financial sense over 3+ years."}
            </p>
          )}
        </div>

        {/* When to build / when to buy */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-5">
            <p className="font-heading font-semibold text-sky-400 text-xs mb-3 uppercase tracking-wide">Build when</p>
            <p className="text-sm text-[var(--ink)]/60 leading-relaxed">{selCat.buildWhen}</p>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <p className="font-heading font-semibold text-emerald-400 text-xs mb-3 uppercase tracking-wide">Buy when</p>
            <p className="text-sm text-[var(--ink)]/60 leading-relaxed">{selCat.buyWhen}</p>
          </div>
        </div>

        <ResultActions
          tool="build-vs-buy"
          answers={answers}
          shareText={`Build or buy ${selCat.label}? Over ${years} years: build ${fmt(totalBuildCost)} vs buy ${fmt(totalSaaSCost)}. Run your numbers:`}
          summary={{ category: selCat.label, verdict: verdictLabels[verdict], buildCost: totalBuildCost, buyCost: totalSaaSCost, breakEvenMonths }}
          selections={{ ...answers, category: selCat.label }}
          primary={
            verdict === "buy"
              ? { label: `Get ${cheapestSaaS.name} set up properly`, hint: "We connect and configure ready-made tools so they fit how you work.", href: quoteHref({ from: "Build vs Buy", note: `${selCat.label}: recommendation is to buy (${cheapestSaaS.name}). Needs setup help.` }) }
              : { label: "Get a fixed quote for the custom build", hint: "Free call, then a written price before any work starts.", href: quoteHref({ from: "Build vs Buy", note: `${selCat.label}: ${verdictLabels[verdict]}. 3-year build ${fmt(totalBuildCost)} vs buy ${fmt(totalSaaSCost)}.`, budget: Math.max(500_000, totalBuildCost / Math.max(1, years) ) }) }
          }
          next={[
            { label: "Price the build in detail", hint: "Cost Estimator", href: "/tools/cost-estimator" },
            { label: "Pick the right tech stack", hint: "Stack Picker", href: "/tools/stack-picker" },
          ]}
          onReset={reset}
        />
      </div>
    );
  }

  /* ── Questions ────────────────────────────────────────────────────────── */
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em]">
          {`Step ${step + 1} of ${BVB_QUESTIONS.length}`}
        </span>
      </div>
      <div className="w-full bg-[var(--border)] rounded-full h-1.5 mb-8">
        <motion.div className="bg-[var(--brand)] h-1.5 rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
      </div>

      {step > 0 && <RecapChips answers={answers} />}

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>

          {/* Category grid */}
          {currentQ?.type === "category-grid" && (
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2">{currentQ.question}</h2>
              <p className="text-sm text-[var(--ink)]/45 mb-6">{currentQ.subtitle}</p>
              <div className="grid sm:grid-cols-3 gap-3">
                {BVB_CATEGORIES.map((cat) => {
                  const on = selCat?.id === cat.id;
                  return (
                    <button key={cat.id} type="button" onClick={() => setSelCat(cat)}
                      className={[
                        "flex items-start gap-3 rounded-xl border p-4 text-left transition-all active:scale-[0.97]",
                        on ? "border-[var(--brand)] bg-[var(--brand)]/8" : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                      ].join(" ")}>
                      <span className="text-xl shrink-0">{cat.icon}</span>
                      <span>
                        <span className={`block font-heading font-semibold text-sm leading-snug ${on ? "text-[var(--brand)]" : "text-[var(--ink)]"}`}>{cat.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Single-select questions */}
          {currentQ?.type === "select" && (
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2">{currentQ.question}</h2>
              <p className="text-sm text-[var(--ink)]/45 mb-6">{currentQ.subtitle}</p>
              <div className="space-y-3">
                {currentQ.options?.map((opt) => {
                  const on = answers[currentQ.id] === opt.id;
                  return (
                    <button key={opt.id} type="button" onClick={() => select(currentQ.id, opt.id)}
                      className={[
                        "flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all",
                        on ? "border-[var(--brand)] bg-[var(--brand)]/8" : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                      ].join(" ")}>
                      <span className={["flex h-5 w-5 shrink-0 mt-0.5 items-center justify-center rounded-full border transition-all",
                        on ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]"].join(" ")}>
                        {on && <span className="block h-2 w-2 rounded-full bg-[var(--page)]" />}
                      </span>
                      <div>
                        <span className="block font-heading font-semibold text-[var(--ink)] text-sm">{opt.label}</span>
                        {opt.hint && <span className="block text-xs text-[var(--ink)]/40 mt-0.5">{opt.hint}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--border)]">
        <button type="button" onClick={back} disabled={step === 0}
          className="text-sm text-[var(--ink)]/40 hover:text-[var(--ink)] disabled:opacity-0 transition-all">← Back</button>
        <button type="button" onClick={next} disabled={!canAdvance}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand)] px-7 font-heading font-semibold text-sm text-[var(--page)] hover:opacity-90 disabled:opacity-30 transition-all active:scale-95">
          {isLast ? "See my answer →" : "Continue →"}
        </button>
      </div>
    </div>
  );
}
