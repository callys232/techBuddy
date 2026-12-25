"use client";

import { useState } from "react";
import { SharedBanner } from "@/components/tools/SharedBanner";
import { IconCheck } from "@tabler/icons-react";
import { STACK_RECOMMENDATIONS } from "@/mock/tools";
import { STACK_QUESTIONS as QUESTIONS, pickStack } from "@/mock/stack-picker";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";

/* Total steps: 4 questions + 1 email gate = 5 before result */
const TOTAL = QUESTIONS.length;

export function StackPicker({ shared = null }: { shared?: Record<string, string> | null }) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => shared ?? {});
  const [step,    setStep]    = useState(0);
  const [result,  setResult]  = useState<(typeof STACK_RECOMMENDATIONS)[0] | null>(() => (shared ? pickStack(shared) : null));

  /* Select option WITHOUT auto-advancing — user must click Continue */
  const select = (optId: string) =>
    setAnswers((prev) => ({ ...prev, [QUESTIONS[step].id]: optId }));

  const next = () => {
    if (!answers[QUESTIONS[step].id]) return;
    if (step < QUESTIONS.length - 1) setStep(step + 1);
    else {
      setResult(pickStack(answers));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const back = () => setStep((s) => Math.max(0, s - 1));

  const [viewingShared, setViewingShared] = useState(!!shared);
  const reset = () => { setViewingShared(false); setAnswers({}); setStep(0); setResult(null); };

  const readable = () =>
    Object.entries(answers).reduce<Record<string, string>>((acc, [k, v]) => {
      const q = QUESTIONS.find((q) => q.id === k);
      const o = q?.options.find((o) => o.id === v);
      return { ...acc, [q?.q ?? k]: o?.label ?? v };
    }, {});

  /* ── Result view ─────────────────────────────────────────────────────────── */
  if (result) {
    return (
      <div className="max-w-2xl mx-auto">
        {viewingShared && <div className="mb-5"><SharedBanner onStart={reset} /></div>}
        <div className="glass rounded-[var(--radius-card)] p-8 border border-[var(--brand)]/30">
          <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.25em] mb-3">
            Recommended stack
          </p>
          <h2 className="font-display text-3xl font-extrabold text-[var(--ink)] mb-1">{result.name}</h2>
          <p className="text-[var(--ink-faint)] mb-6">{result.tagline}</p>

          <div className="grid sm:grid-cols-2 gap-3 mb-6">
            {result.stack.map((s) => (
              <div key={s.role} className="flex items-center gap-3 glass rounded-xl px-4 py-3 border border-[var(--border)]">
                <span className="text-xs text-[var(--ink-faint)] w-20 shrink-0">{s.role}</span>
                <span className="font-mono text-xs text-[var(--brand)]">{s.tech}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-[var(--ink)]/60 leading-relaxed mb-4">{result.why}</p>

        </div>
        <div className="mt-6">
          <ResultActions
            tool="stack-picker"
            answers={answers}
            shareText={`My recommended tech stack: ${result.name}. Find yours in 4 questions:`}
            summary={{ stack: result.name, tagline: result.tagline }}
            selections={readable()}
            primary={{
              label: `Build it on ${result.name}`,
              hint: "Free call, then a fixed price in writing.",
              href: quoteHref({ from: "Stack Picker", note: `Recommended stack: ${result.name}. Answers: ${Object.values(readable()).join(", ")}` }),
            }}
            next={[
              { label: "What will it cost?", hint: "Cost Estimator", href: `/tools/cost-estimator?type=${answers.product === "mobile" ? "mobile" : answers.product === "ecommerce" ? "ecommerce" : "webapp"}` },
              { label: "How long will it take?", hint: "Timeline Estimator", href: "/tools/timeline-estimator" },
            ]}
            onReset={reset}
          />
        </div>
      </div>
    );
  }

  /* ── Questions ───────────────────────────────────────────────────────────── */
  const current = QUESTIONS[step];
  const currentSel = answers[current.id];

  return (
    <div className="max-w-xl mx-auto">
      {/* Progress */}
      <div className="flex gap-1.5 mb-6">
        {Array.from({ length: TOTAL }, (_, i) => (
          <div key={i} className={["h-1 flex-1 rounded-full transition-all duration-300",
            i < step ? "bg-[var(--brand)]" : i === step ? "bg-[var(--brand)]/60" : "bg-[var(--border)]",
          ].join(" ")} />
        ))}
      </div>

      {/* Previous answers recap */}
      {step > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {QUESTIONS.slice(0, step).map((q) => {
            const val = answers[q.id];
            const label = q.options.find((o) => o.id === val)?.label ?? val;
            return label ? (
              <span key={q.id}
                className="flex items-center gap-1.5 text-[11px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--ink-faint)]">
                <span className="text-[var(--ink-faint)]">{q.id === "product" ? "Building" : q.id === "scale" ? "Scale" : q.id === "payments" ? "Payments" : "Offline"}:</span>
                <span className="font-medium text-[var(--ink)]/75">{label}</span>
              </span>
            ) : null;
          })}
        </div>
      )}

      <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.25em] mb-3">
        Question {step + 1} of {QUESTIONS.length}
      </p>
      <h2 className="font-display text-2xl font-bold text-[var(--ink)] mb-6">{current.q}</h2>

      {/* Options — highlight selected, don't auto-advance */}
      <div className="flex flex-col gap-3 mb-8">
        {current.options.map((opt) => {
          const selected = currentSel === opt.id;
          return (
            <button key={opt.id} type="button" onClick={() => select(opt.id)}
              className={[
                "flex items-center justify-between rounded-xl border px-5 py-4 text-left transition-all active:scale-[0.98]",
                selected
                  ? "border-[var(--brand)] bg-[var(--brand)]/8 shadow-[0_0_12px_rgba(56,189,248,0.12)]"
                  : "border-[var(--border)] hover:border-[var(--brand)]/50 hover:bg-[var(--brand)]/4",
              ].join(" ")}>
              <span>
                <span className={["block font-heading font-semibold text-sm transition-colors",
                  selected ? "text-[var(--brand)]" : "text-[var(--ink)]",
                ].join(" ")}>{opt.label}</span>
                {opt.hint && <span className="block text-xs text-[var(--ink-faint)] mt-0.5">{opt.hint}</span>}
              </span>
              <span className={["flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                selected ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
              ].join(" ")}>
                {selected && <IconCheck size={10} className="text-[var(--page)]" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Nav */}
      <div className="flex items-center justify-between pt-5 border-t border-[var(--border)]">
        <button type="button" onClick={back} disabled={step === 0}
          className="text-sm text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-0 transition-all">
          ← Back
        </button>
        <button type="button" onClick={next} disabled={!currentSel}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand)] px-7 font-semibold text-sm text-[var(--page)] hover:opacity-90 disabled:opacity-30 transition-all active:scale-95">
          {step === QUESTIONS.length - 1 ? "See my recommendation →" : "Continue →"}
        </button>
      </div>
    </div>
  );
}
