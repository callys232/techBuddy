"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconCheck, IconAlertCircle, IconAlertTriangle, IconShieldCheck } from "@tabler/icons-react";
import { NDPR_QUESTIONS, NDPR_SECTIONS, scoreNDPR, type NDPRAnswer } from "@/mock/ndpr";
import { ResultActions } from "@/components/tools/ResultActions";
import { SharedBanner } from "@/components/tools/SharedBanner";
import { quoteHref } from "@/lib/toolShare";

/* ── Answer button ─────────────────────────────────────────────────────────── */

function AnswerBtn({
  value, label, hint, selected, onClick,
}: { value: NDPRAnswer; label: string; hint?: string; selected: boolean; onClick: () => void }) {
  const colors = {
    yes:     selected ? "border-emerald-500 bg-emerald-500/8 text-emerald-400"   : "border-[var(--border)] hover:border-emerald-500/50",
    partial: selected ? "border-amber-400 bg-amber-400/8 text-amber-400"         : "border-[var(--border)] hover:border-amber-400/50",
    no:      selected ? "border-rose-400 bg-rose-400/8 text-rose-400"            : "border-[var(--border)] hover:border-rose-400/50",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex items-start gap-3 rounded-xl border p-4 text-left transition-all w-full",
        colors[value as "yes" | "partial" | "no"],
      ].join(" ")}
    >
      <span className={[
        "flex h-5 w-5 shrink-0 mt-0.5 items-center justify-center rounded-full border transition-all",
        selected
          ? value === "yes"     ? "bg-emerald-500 border-emerald-500"
          : value === "partial" ? "bg-amber-400 border-amber-400"
          :                       "bg-rose-400 border-rose-400"
          : "border-[var(--border)]",
      ].join(" ")}>
        {selected && <IconCheck size={10} className="text-[var(--page)]" />}
      </span>
      <span>
        <span className="block font-heading font-semibold text-[var(--ink)] text-sm">{label}</span>
        {hint && <span className="block text-xs text-[var(--ink-faint)] mt-0.5">{hint}</span>}
      </span>
    </button>
  );
}

/* ── Score ring ────────────────────────────────────────────────────────────── */

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r   = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width="130" height="130" viewBox="0 0 130 130" className="mx-auto">
      <circle cx="65" cy="65" r={r} fill="none" stroke="currentColor" strokeWidth="8" className="text-[var(--border)]" />
      <motion.circle
        cx="65" cy="65" r={r}
        fill="none" strokeWidth="8"
        strokeLinecap="round"
        className={color.replace("text-", "stroke-")}
        strokeDasharray={`${dash} ${circ}`}
        transform="rotate(-90 65 65)"
        initial={{ strokeDasharray: `0 ${circ}` }}
        animate={{ strokeDasharray: `${dash} ${circ}` }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
      <text x="65" y="60" textAnchor="middle" fontSize={28} fontWeight={800} className="fill-current">
        {score}
      </text>
      <text x="65" y="78" textAnchor="middle" fontSize={11} className="fill-current opacity-40">
        / 100
      </text>
    </svg>
  );
}

/* ── Component ─────────────────────────────────────────────────────────────── */

const TOTAL_STEPS = NDPR_QUESTIONS.length;

export function NDPRChecker({ shared = null }: { shared?: Record<string, NDPRAnswer> | null }) {
  const [step,     setStep]    = useState(0);
  const [answers,  setAnswers] = useState<Record<string, NDPRAnswer>>(() => shared ?? {});
  const [result,   setResult]  = useState<ReturnType<typeof scoreNDPR> | null>(() => (shared ? scoreNDPR(shared) : null));
  const [viewingShared, setViewingShared] = useState(!!shared);

  const currentQ    = NDPR_QUESTIONS[step];
  const currentAns  = currentQ ? answers[currentQ.id] ?? null : null;
  const sectionIdx  = currentQ ? NDPR_SECTIONS.indexOf(currentQ.section) : -1;
  const isLast      = step === NDPR_QUESTIONS.length - 1;

  const answerQ = (val: NDPRAnswer) => {
    if (!currentQ) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
  };

  const next = () => {
    if (!currentAns) return;
    if (isLast) {
      setResult(scoreNDPR(answers));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setStep((s) => s + 1);
    }
  };

  const back  = () => setStep((s) => Math.max(0, s - 1));
  const reset = () => { setAnswers({}); setStep(0); setResult(null); setViewingShared(false); };

  /* ── Results ──────────────────────────────────────────────────────────── */
  if (result) {
    const gIcon =
      result.grade === "compliant"    ? <IconShieldCheck size={22} className="text-emerald-400" /> :
      result.grade === "progressing"  ? <IconAlertCircle size={22} className="text-sky-400"     /> :
      result.grade === "at-risk"      ? <IconAlertTriangle size={22} className="text-amber-400" /> :
                                        <IconAlertTriangle size={22} className="text-rose-400"  />;

    return (
      <div className="max-w-3xl mx-auto space-y-8">
        {viewingShared && <SharedBanner onStart={reset} />}
        {/* Score card */}
        <div className="glass rounded-[var(--radius-card)] border border-[var(--border)] p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--brand)] mb-6">
            Your data protection score
          </p>
          <ScoreRing score={result.score} color={result.gradeColor} />
          <div className="flex items-center justify-center gap-2 mt-4">
            {gIcon}
            <span className={`font-display text-lg font-bold ${result.gradeColor}`}>{result.gradeLabel}</span>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-[var(--border)] text-sm">
            <div><p className="font-bold text-emerald-400">{result.passed.length}</p><p className="text-[var(--ink-faint)] text-xs">Passing</p></div>
            <div><p className="font-bold text-amber-400">{result.partial.length}</p><p className="text-[var(--ink-faint)] text-xs">Partial</p></div>
            <div><p className="font-bold text-rose-400">{result.failed.length}</p><p className="text-[var(--ink-faint)] text-xs">Failing</p></div>
          </div>
        </div>

        {/* Critical gaps first */}
        {result.critical.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-rose-400/30 bg-rose-500/5 p-6">
            <h3 className="font-display font-bold text-rose-400 mb-4 flex items-center gap-2">
              <IconAlertTriangle size={16} />
              {result.critical.length} Critical Gap{result.critical.length > 1 ? "s" : ""} — Fix These First
            </h3>
            <div className="space-y-4">
              {result.critical.map((q) => (
                <div key={q.id} className="border-l-2 border-rose-400/40 pl-4">
                  <p className="font-heading font-semibold text-[var(--ink)] text-sm">{q.question}</p>
                  <p className="text-xs text-[var(--ink-faint)] mt-1 leading-relaxed">{q.failAdvice}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Partial items */}
        {result.partial.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-amber-400/25 bg-amber-500/5 p-6">
            <h3 className="font-display font-bold text-amber-400 mb-4 flex items-center gap-2">
              <IconAlertCircle size={16} />
              {result.partial.length} Partial — Needs Strengthening
            </h3>
            <div className="space-y-4">
              {result.partial.map((q) => (
                <div key={q.id} className="border-l-2 border-amber-400/40 pl-4">
                  <p className="font-heading font-semibold text-[var(--ink)] text-sm">{q.question}</p>
                  <p className="text-xs text-[var(--ink-faint)] mt-1 leading-relaxed">{q.failAdvice}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other failed */}
        {result.failed.filter((q) => q.weight < 3).length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3 className="font-heading font-bold text-[var(--ink)]/70 mb-4">
              {result.failed.filter((q) => q.weight < 3).length} Additional Gaps
            </h3>
            <div className="space-y-4">
              {result.failed.filter((q) => q.weight < 3).map((q) => (
                <div key={q.id} className="border-l-2 border-[var(--border)] pl-4">
                  <p className="font-heading font-semibold text-[var(--ink)] text-sm">{q.question}</p>
                  <p className="text-xs text-[var(--ink-faint)] mt-1 leading-relaxed">{q.failAdvice}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* What's passing */}
        {result.passed.length > 0 && (
          <div className="rounded-[var(--radius-card)] border border-emerald-500/20 bg-emerald-500/5 p-5">
            <h3 className="font-heading font-semibold text-emerald-400 text-sm mb-3">
              ✓ {result.passed.length} requirement{result.passed.length > 1 ? "s" : ""} you&apos;re meeting
            </h3>
            <div className="space-y-1">
              {result.passed.map((q) => (
                <div key={q.id} className="flex items-center gap-2 text-xs text-[var(--ink-faint)]">
                  <IconCheck size={11} className="text-emerald-400 shrink-0" />
                  {q.question}
                </div>
              ))}
            </div>
          </div>
        )}

        <ResultActions
          tool="ndpr-checker"
          answers={answers}
          shareText={`Our Nigeria data protection (NDPA) score: ${result.score}/100. Check yours in 16 questions:`}
          summary={{ score: result.score, grade: result.grade, criticalGaps: result.critical.length }}
          selections={Object.fromEntries(NDPR_QUESTIONS.map((q) => [q.question, answers[q.id] ?? "no"]))}
          primary={{
            label: result.grade === "compliant" ? "Keep it that way as you grow" : "Get the technical gaps fixed",
            hint: "Consent flows, data deletion, access controls and secure storage, done alongside your legal adviser.",
            href: quoteHref({ from: "Data protection checker", note: `NDPA score ${result.score}/100 (${result.grade}). ${result.critical.length} critical gaps.` }),
          }}
          next={[
            { label: "Free audit of your site", hint: "Reviewed by an engineer", href: "/tools/free-audit" },
            { label: "Security services", hint: "Penetration testing and hardening", href: "/services/security-pentesting" },
          ]}
          onReset={reset}
        />
      </div>
    );
  }

  /* ── Question ────────────────────────────────────────────────────────────── */
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="max-w-xl mx-auto">
      {/* Section label + progress */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em]">
          {currentQ?.section}
        </span>
        <span className="text-xs text-[var(--ink-faint)]">{step + 1} / {NDPR_QUESTIONS.length}</span>
      </div>
      <div className="w-full bg-[var(--border)] rounded-full h-1.5 mb-8">
        <motion.div
          className="bg-[var(--brand)] h-1.5 rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Section breadcrumb dots */}
      <div className="flex items-center gap-1.5 mb-6">
        {NDPR_SECTIONS.map((s, i) => (
          <div key={s} className={["h-1 rounded-full transition-all duration-300 flex-1",
            i < sectionIdx ? "bg-[var(--brand)]"
            : i === sectionIdx ? "bg-[var(--brand)]/60"
            : "bg-[var(--border)]",
          ].join(" ")} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <h2 className="font-display text-xl font-extrabold text-[var(--ink)] mb-2 leading-snug">
            {currentQ?.question}
          </h2>
          {currentQ?.weight === 3 && (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded-full mb-3">
              <IconAlertCircle size={9} /> Critical NDPA requirement
            </span>
          )}
          <p className="text-sm text-[var(--ink-faint)] mb-6 leading-relaxed">{currentQ?.guidance}</p>

          <div className="space-y-3">
            <AnswerBtn value="yes" selected={currentAns === "yes"} onClick={() => answerQ("yes")}
              label="Yes — fully in place"
              hint="We have this implemented and documented" />
            <AnswerBtn value="partial" selected={currentAns === "partial"} onClick={() => answerQ("partial")}
              label="Partial"
              hint={currentQ?.partialLabel} />
            <AnswerBtn value="no" selected={currentAns === "no"} onClick={() => answerQ("no")}
              label="No — not yet in place"
              hint="We haven't addressed this requirement" />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Nav */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--border)]">
        <button type="button" onClick={back} disabled={step === 0}
          className="text-sm text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-0 transition-all">
          ← Back
        </button>
        <button type="button" onClick={next} disabled={!currentAns}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand)] px-7 font-semibold text-sm text-[var(--page)] hover:opacity-90 disabled:opacity-30 transition-all active:scale-95">
          {isLast ? "See my score →" : "Next →"}
        </button>
      </div>
    </div>
  );
}
