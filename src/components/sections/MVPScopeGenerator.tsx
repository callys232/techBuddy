"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconCheck, IconX, IconArrowRight, IconClock, IconBulb } from "@tabler/icons-react";
import { MVP_QUESTIONS, generateMVPScope } from "@/mock/mvp-scope";
import { ResultActions } from "@/components/tools/ResultActions";
import { SharedBanner } from "@/components/tools/SharedBanner";
import { quoteHref } from "@/lib/toolShare";
import { mvpToCostParams } from "@/lib/toolChain";

const Q_COUNT = MVP_QUESTIONS.length;

const flatten = (answers: Record<string, string | string[]>) => {
  const flat: Record<string, string> = {};
  MVP_QUESTIONS.forEach((q) => {
    const v = answers[q.id];
    flat[q.id] = Array.isArray(v) ? v.join(", ") : (v as string) ?? "";
  });
  return flat;
};

/* ── Phase badge ─────────────────────────────────────────────────────────── */

function PhaseBadge({ phase }: { phase: 1 | 2 | "never" }) {
  const map = {
    1:       "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    2:       "bg-sky-500/10 text-sky-400 border-sky-500/20",
    never:   "bg-rose-500/10 text-rose-400 border-rose-500/20",
  } as const;
  const label = { 1: "Phase 1", 2: "Phase 2", never: "Skip" } as const;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold shrink-0 ${map[phase]}`}>
      {label[phase]}
    </span>
  );
}

/* ── Selected answers sidebar ─────────────────────────────────────────────── */

function AnswersSidebar({ answers, questions, step }: {
  answers: Record<string, string | string[]>;
  questions: typeof MVP_QUESTIONS;
  step: number;
}) {
  const filled = questions.slice(0, step).filter((q) => answers[q.id]);
  if (!filled.length) return null;
  return (
    <div className="hidden lg:block w-56 shrink-0">
      <div className="sticky top-24 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--ink-faint)] mb-3">Your answers</p>
        <div className="space-y-2.5">
          {filled.map((q) => {
            const val = answers[q.id];
            const display = Array.isArray(val)
              ? val.map((v) => q.options?.find((o) => o.id === v)?.label ?? v).join(", ")
              : q.options?.find((o) => o.id === val)?.label ?? val;
            return (
              <div key={q.id}>
                <p className="text-[10px] text-[var(--ink-faint)] leading-snug">{q.question}</p>
                <p className="text-[11px] font-semibold text-[var(--brand)] leading-snug mt-0.5 line-clamp-2">{display}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── Component ─────────────────────────────────────────────────────────────── */

export function MVPScopeGenerator({ shared = null }: { shared?: Record<string, string | string[]> | null }) {
  const [step,    setStep]    = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>(() => shared ?? {});
  const [result,  setResult]  = useState<ReturnType<typeof generateMVPScope> | null>(() => (shared ? generateMVPScope(flatten(shared)) : null));
  const [viewingShared, setViewingShared] = useState(!!shared);

  const currentQ    = MVP_QUESTIONS[step];
  const isText      = currentQ?.type === "text";
  const isMulti     = currentQ?.type === "multiselect";
  const isLast      = step === Q_COUNT - 1;

  /* ── Answer handlers ───────────────────────────────────────────────────── */

  const setAnswer = (val: string | string[]) =>
    setAnswers((prev) => ({ ...prev, [currentQ!.id]: val }));

  const toggleMulti = (optId: string) => {
    const current = (answers[currentQ!.id] as string[] | undefined) ?? [];
    setAnswer(current.includes(optId) ? current.filter((v) => v !== optId) : [...current, optId]);
  };

  const currentVal = currentQ ? answers[currentQ.id] : undefined;
  const canAdvance =
    isText               ? !!(currentVal as string)?.trim() :
    isMulti              ? !!(currentVal as string[])?.length :
                           !!currentVal;

  /* ── Navigation ─────────────────────────────────────────────────────────── */

  const next = () => {
    if (!canAdvance) return;
    if (isLast) {
      setResult(generateMVPScope(flatten(answers)));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setStep((s) => Math.min(Q_COUNT - 1, s + 1));
    }
  };

  const back  = () => setStep((s) => Math.max(0, s - 1));
  const reset = () => { setAnswers({}); setStep(0); setResult(null); setViewingShared(false); };

  /* ── Results ──────────────────────────────────────────────────────────────── */
  if (result) {
    const flatAnswers = flatten(answers);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {viewingShared && <SharedBanner onStart={reset} />}
        {/* Header */}
        <div className="glass rounded-[var(--radius-card)] border border-[var(--brand)]/30 p-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--brand)] mb-1">Your MVP Scope</p>
          <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-1">
            {flatAnswers.description || "Your product"}
          </h2>
          <p className="text-sm text-[var(--ink-faint)] mb-4">
            {flatAnswers["core-action"] ? `Core feature: ${flatAnswers["core-action"]}` : ""}
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 text-[var(--ink-faint)]">
              <IconClock size={11} /> {result.weekRange} weeks estimated
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 text-[var(--ink-faint)]">
              Stack: {result.stackHint}
            </span>
          </div>
        </div>

        {/* Insights */}
        {result.insights.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-amber-400/25 bg-amber-500/5 p-5">
            <p className="flex items-center gap-2 font-heading font-semibold text-amber-400 text-sm mb-3">
              <IconBulb size={14} /> Strategic insight{result.insights.length > 1 ? "s" : ""} for your build
            </p>
            <div className="space-y-3">
              {result.insights.map((ins, i) => (
                <p key={i} className="text-sm text-[var(--ink)]/60 leading-relaxed pl-4 border-l-2 border-amber-400/30">{ins}</p>
              ))}
            </div>
          </div>
        )}

        {/* Phase 1 */}
        <div className="rounded-[var(--radius-card)] border border-emerald-500/25 bg-emerald-500/5 p-6">
          <h3 className="font-display font-bold text-emerald-400 mb-1 flex items-center gap-2">
            <IconCheck size={16} /> Build in Phase 1 ({result.phase1.length} features)
          </h3>
          <p className="text-xs text-[var(--ink-faint)] mb-4">These are the features without which your product cannot deliver its core value.</p>
          <div className="space-y-3">
            {result.phase1.map((f) => (
              <div key={f.feature} className="flex items-start gap-3">
                <PhaseBadge phase={1} />
                <div>
                  <p className="font-heading font-semibold text-[var(--ink)] text-sm leading-snug">{f.feature}</p>
                  <p className="text-xs text-[var(--ink-faint)] mt-0.5 leading-relaxed">{f.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Phase 2 */}
        <div className="rounded-[var(--radius-card)] border border-sky-500/20 bg-sky-500/5 p-6">
          <h3 className="font-display font-bold text-sky-400 mb-1 flex items-center gap-2">
            <IconArrowRight size={16} /> Build after you have paying users ({result.phase2.length} features)
          </h3>
          <p className="text-xs text-[var(--ink-faint)] mb-4">
            These are real features your users will want — just not before you&apos;ve validated the core.
          </p>
          <div className="space-y-2">
            {result.phase2.map((f) => (
              <div key={f.feature} className="flex items-start gap-3">
                <PhaseBadge phase={2} />
                <p className="text-sm text-[var(--ink-faint)] leading-snug">{f.feature}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Never build */}
        <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="font-heading font-semibold text-[var(--ink)]/60 text-sm mb-3 flex items-center gap-2">
            <IconX size={14} className="text-rose-400" /> Do NOT build in Phase 1
          </h3>
          <div className="space-y-1.5">
            {result.neverBuild.map((item) => (
              <div key={item} className="flex items-start gap-2 text-xs text-[var(--ink-faint)]">
                <IconX size={10} className="text-rose-400 shrink-0 mt-0.5" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <ResultActions
          tool="mvp-scope"
          answers={answers}
          shareText={`My MVP plan: ${result.phase1.length} features for launch, about ${result.weekRange} weeks. Scope yours:`}
          summary={{ phase1: result.phase1.map((f) => f.feature).join("; "), phase2Count: result.phase2.length, weekRange: result.weekRange, stack: result.stackHint }}
          selections={flatAnswers}
          primary={{
            label: "Get a fixed quote for Phase 1",
            hint: `${result.phase1.length} features, about ${result.weekRange} weeks. We'll confirm the price in writing.`,
            href: quoteHref({ from: "MVP Scope", note: `Idea: ${flatAnswers.description}. Phase 1: ${result.phase1.map((f) => f.feature).join("; ")}. Est. ${result.weekRange} weeks.` }),
          }}
          next={[
            { label: "Price this scope", hint: "Cost Estimator, with your answers", href: `/tools/cost-estimator?${mvpToCostParams(flatAnswers)}` },
            { label: "Plan the timeline", hint: "Timeline Estimator", href: "/tools/timeline-estimator" },
          ]}
          onReset={reset}
        />
      </div>
    );
  }

  /* ── Question step ───────────────────────────────────────────────────────── */
  const progress = (step / (Q_COUNT + 1)) * 100;

  return (
    <div className="flex gap-8 max-w-3xl mx-auto">
      <AnswersSidebar answers={answers} questions={MVP_QUESTIONS} step={step} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em]">
            Question {step + 1} of {Q_COUNT}
          </span>
          {isMulti && (
            <span className="text-[10px] font-mono text-[var(--ink-faint)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full">
              Select all that apply
            </span>
          )}
        </div>
        <div className="w-full bg-[var(--border)] rounded-full h-1.5 mb-8">
          <motion.div className="bg-[var(--brand)] h-1.5 rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <h2 className="font-display text-xl font-extrabold text-[var(--ink)] mb-1 leading-snug">
              {currentQ?.question}
            </h2>
            <p className="text-sm text-[var(--ink-faint)] mb-6 leading-relaxed">{currentQ?.subtitle}</p>

            {/* Text input */}
            {isText && (
              <div>
                <textarea
                  autoFocus
                  value={(currentVal as string) ?? ""}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder={currentQ?.placeholder}
                  maxLength={currentQ?.maxLength}
                  rows={3}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]/20 transition-colors resize-none"
                />
                <div className="flex justify-end mt-1">
                  <span className="text-[10px] text-[var(--ink-faint)]">
                    {(currentVal as string)?.length ?? 0} / {currentQ?.maxLength}
                  </span>
                </div>
              </div>
            )}

            {/* Single select */}
            {!isText && !isMulti && (
              <div className="space-y-2.5">
                {currentQ?.options?.map((opt) => {
                  const sel = currentVal === opt.id;
                  return (
                    <button key={opt.id} type="button"
                      onClick={() => setAnswer(opt.id)}
                      className={[
                        "flex items-center justify-between w-full rounded-xl border px-5 py-3.5 text-left transition-all group active:scale-[0.98]",
                        sel
                          ? "border-[var(--brand)] bg-[var(--brand)]/8 text-[var(--brand)]"
                          : "border-[var(--border)] hover:border-[var(--brand)]/50 hover:bg-[var(--brand)]/4",
                      ].join(" ")}>
                      <span>
                        <span className="block font-heading font-semibold text-[var(--ink)] text-sm group-hover:text-[var(--brand)] transition-colors">{opt.label}</span>
                        {opt.hint && <span className="block text-xs text-[var(--ink-faint)] mt-0.5">{opt.hint}</span>}
                      </span>
                      <span className={["flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                        sel ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                      ].join(" ")}>
                        {sel && <IconCheck size={10} className="text-[var(--page)]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Multi-select */}
            {isMulti && (
              <div className="space-y-2.5">
                {currentQ?.options?.map((opt) => {
                  const sel = ((currentVal as string[]) ?? []).includes(opt.id);
                  return (
                    <button key={opt.id} type="button"
                      onClick={() => toggleMulti(opt.id)}
                      className={[
                        "flex items-center gap-3 w-full rounded-xl border px-5 py-3.5 text-left transition-all active:scale-[0.98]",
                        sel
                          ? "border-[var(--brand)] bg-[var(--brand)]/8"
                          : "border-[var(--border)] hover:border-[var(--brand)]/50 hover:bg-[var(--brand)]/4",
                      ].join(" ")}>
                      <span className={["flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-all",
                        sel ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                      ].join(" ")}>
                        {sel && <IconCheck size={10} className="text-[var(--page)]" />}
                      </span>
                      <span>
                        <span className="block font-heading font-semibold text-[var(--ink)] text-sm">{opt.label}</span>
                        {opt.hint && <span className="block text-xs text-[var(--ink-faint)] mt-0.5">{opt.hint}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--border)]">
          <button type="button" onClick={back} disabled={step === 0}
            className="text-sm text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-0 transition-all">
            ← Back
          </button>
          <button type="button" onClick={next} disabled={!canAdvance}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand)] px-7 font-heading font-semibold text-sm text-[var(--page)] hover:opacity-90 disabled:opacity-30 transition-all active:scale-95">
            {isLast ? "See my scope →" : isMulti && !(currentVal as string[])?.length ? "Skip →" : "Continue →"}
          </button>
        </div>
      </div>
    </div>
  );
}
