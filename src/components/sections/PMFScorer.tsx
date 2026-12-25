"use client";

import { useState } from "react";
import { SharedBanner } from "@/components/tools/SharedBanner";
import { motion, AnimatePresence } from "framer-motion";
import { IconCheck, IconArrowRight, IconAlertTriangle } from "@tabler/icons-react";
import { PMF_QUESTIONS, PMF_SECTIONS, scorePMF } from "@/mock/pmf-score";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";

const TOTAL = PMF_QUESTIONS.length;


/* ── Score ring ─────────────────────────────────────────────────────────── */

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r    = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const strokeClass = color
    .replace("text-emerald-400", "stroke-emerald-400")
    .replace("text-sky-400",     "stroke-sky-400")
    .replace("text-amber-400",   "stroke-amber-400")
    .replace("text-rose-400",    "stroke-rose-400");

  return (
    <svg width="130" height="130" viewBox="0 0 130 130" className="mx-auto">
      <circle cx="65" cy="65" r={r} fill="none" stroke="currentColor" strokeWidth="8" className="text-[var(--border)]" />
      <motion.circle
        cx="65" cy="65" r={r} fill="none" strokeWidth="8" strokeLinecap="round"
        className={strokeClass}
        strokeDasharray={`${dash} ${circ}`}
        transform="rotate(-90 65 65)"
        initial={{ strokeDasharray: `0 ${circ}` }}
        animate={{ strokeDasharray: `${dash} ${circ}` }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      <text x="65" y="60" textAnchor="middle" fontSize={28} fontWeight={800} className="fill-current">{score}</text>
      <text x="65" y="78" textAnchor="middle" fontSize={11} className="fill-current opacity-40">/ 100</text>
    </svg>
  );
}

/* ── Section bar ─────────────────────────────────────────────────────────── */

function SectionBar({ name, score, color }: { name: string; score: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 shrink-0 text-xs text-[var(--ink-faint)] text-right">{name}</span>
      <div className="flex-1 h-4 bg-[var(--page)] rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      <span className="w-10 text-xs font-mono text-[var(--ink-faint)] text-right">{score}%</span>
    </div>
  );
}

/* ── Component ─────────────────────────────────────────────────────────── */

export function PMFScorer({ shared = null }: { shared?: Record<string, string> | null }) {
  const [step,     setStep]    = useState(0);
  const [answers,  setAnswers] = useState<Record<string, string>>(() => shared ?? {});
  const [result,   setResult]  = useState<ReturnType<typeof scorePMF> | null>(() => (shared ? scorePMF(shared) : null));

  const currentQ    = PMF_QUESTIONS[step];
  const sectionIdx  = currentQ ? PMF_SECTIONS.indexOf(currentQ.section) : -1;
  const currentSel  = currentQ ? answers[currentQ.id] : undefined;
  const isLast      = step === PMF_QUESTIONS.length - 1;

  const next = () => {
    if (!currentSel) return;
    if (isLast) {
      setResult(scorePMF(answers));
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setStep((s) => Math.min(TOTAL - 1, s + 1));
    }
  };

  const back  = () => setStep((s) => Math.max(0, s - 1));
  const [viewingShared, setViewingShared] = useState(!!shared);
  const reset = () => { setViewingShared(false); setStep(0); setAnswers({}); setResult(null); };
  const canAdvance = !!currentSel;

  /* ── Results ─────────────────────────────────────────────────────────── */
  if (result) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {viewingShared && <SharedBanner onStart={reset} />}
        {/* Score card */}
        <div className="glass rounded-[var(--radius-card)] border border-[var(--border)] p-8 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--brand)] mb-5">Your PMF Score</p>
          <ScoreRing score={result.score} color={result.gradeColor} />
          <p className={`font-display text-xl font-bold mt-4 ${result.gradeColor}`}>{result.gradeLabel}</p>
        </div>

        {/* Section breakdown */}
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
          <h3 className="font-heading font-bold text-[var(--ink)] mb-5">Score by dimension</h3>
          <div className="space-y-3">
            {result.sections.map((s) => (
              <SectionBar key={s.name} name={s.name} score={s.score} color={s.color} />
            ))}
          </div>
        </div>

        {/* Top action */}
        <div className="rounded-[var(--radius-card)] border border-[var(--brand)]/30 bg-[var(--brand)]/5 p-6">
          <p className="font-heading font-bold text-[var(--brand)] mb-2 flex items-center gap-2">
            <IconArrowRight size={15} /> Your single most important next action
          </p>
          <p className="text-sm text-[var(--ink)]/65 leading-relaxed">{result.topAction}</p>
        </div>

        {/* Gaps */}
        {result.gaps.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-amber-400/25 bg-amber-500/5 p-6">
            <h3 className="font-heading font-bold text-amber-400 mb-4 flex items-center gap-2">
              <IconAlertTriangle size={15} />
              {result.gaps.length} gap{result.gaps.length > 1 ? "s" : ""} holding you back
            </h3>
            <div className="space-y-4">
              {result.gaps.map(({ q, score, advice }) => (
                <div key={q.id} className="border-l-2 border-amber-400/40 pl-4">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-heading font-semibold text-[var(--ink)] text-sm">{q.question}</p>
                    <span className="font-mono text-xs text-amber-400 shrink-0">{score}/100</span>
                  </div>
                  <p className="text-xs text-[var(--ink-faint)] leading-relaxed">{advice}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Strengths */}
        {result.strengths.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-emerald-500/20 bg-emerald-500/5 p-5">
            <h3 className="font-heading font-semibold text-emerald-400 text-sm mb-3">
              ✓ {result.strengths.length} strong signal{result.strengths.length > 1 ? "s" : ""}
            </h3>
            <div className="space-y-1">
              {result.strengths.map(({ q }) => (
                <div key={q.id} className="flex items-center gap-2 text-xs text-[var(--ink-faint)]">
                  <IconCheck size={11} className="text-emerald-400 shrink-0" />
                  {q.question}
                </div>
              ))}
            </div>
          </div>
        )}

        <ResultActions
          tool="pmf-score"
          answers={answers}
          shareText={`My product-market fit score: ${result.score}/100 (${result.gradeLabel}). Check yours:`}
          summary={{ score: result.score, grade: result.gradeLabel, gaps: result.gaps.length, topAction: result.topAction }}
          selections={answers}
          primary={{
            label: result.grade === "achieved" ? "Ready to scale? Plan the next stage with us." : "Want help closing these gaps?",
            hint: "Free call. We'll look at your score and suggest the smallest useful next step.",
            href: quoteHref({ from: "PMF Score", note: `PMF score ${result.score}/100 (${result.gradeLabel}). ${result.gaps.length} gaps. Top action: ${result.topAction}` }),
          }}
          next={[
            { label: "Scope your next version", hint: "MVP Scope Generator", href: "/tools/mvp-scope" },
            { label: "Draft a business plan", hint: "Business Plan Generator", href: "/tools/business-plan-generator" },
          ]}
          onReset={reset}
        />
      </div>
    );
  }

  /* ── Questions ─────────────────────────────────────────────────────────── */
  const progress = (step / TOTAL) * 100;

  return (
    <div className="max-w-xl mx-auto">
      {/* Section progress */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em]">
          {currentQ?.section}
        </span>
        <span className="text-xs text-[var(--ink-faint)]">{step + 1} / {PMF_QUESTIONS.length}</span>
      </div>
      <div className="w-full bg-[var(--border)] rounded-full h-1.5 mb-2">
        <motion.div className="bg-[var(--brand)] h-1.5 rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
      </div>

      {/* Section dots */}
      <div className="flex gap-1.5 mb-8">
        {PMF_SECTIONS.map((s, i) => (
          <div key={s} className={["h-1 flex-1 rounded-full transition-all duration-300",
            i < sectionIdx ? "bg-[var(--brand)]" : i === sectionIdx ? "bg-[var(--brand)]/60" : "bg-[var(--border)]",
          ].join(" ")} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
          <h2 className="font-display text-xl font-extrabold text-[var(--ink)] mb-2 leading-snug">
            {currentQ?.question}
          </h2>
          <p className="text-sm text-[var(--ink-faint)] mb-6 leading-relaxed">{currentQ?.subtitle}</p>

          <div className="space-y-3">
            {currentQ?.options.map((opt) => {
              const on = currentSel === opt.id;
              return (
                <button key={opt.id} type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: opt.id }))}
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
                    {opt.hint && <span className="block text-xs text-[var(--ink-faint)] mt-0.5">{opt.hint}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--border)]">
        <button type="button" onClick={back} disabled={step === 0}
          className="text-sm text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-0 transition-all">← Back</button>
        <button type="button" onClick={next} disabled={!canAdvance}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand)] px-7 font-heading font-semibold text-sm text-[var(--page)] hover:opacity-90 disabled:opacity-30 transition-all active:scale-95">
          {isLast ? "See my score →" : "Continue →"}
        </button>
      </div>
    </div>
  );
}
