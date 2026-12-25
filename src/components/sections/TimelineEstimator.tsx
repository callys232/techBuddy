"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconCheck, IconCalendar, IconAlertCircle } from "@tabler/icons-react";
import { ResultActions } from "@/components/tools/ResultActions";
import { SharedBanner } from "@/components/tools/SharedBanner";
import { quoteHref } from "@/lib/toolShare";
import { computeTimeline, EMPTY_TIMELINE, type TimelineSelections } from "@/mock/timeline";

import {
  TIMELINE_PROJECT_TYPES,
  TIMELINE_FEATURES,
  TIMELINE_READINESS,
  TIMELINE_FEEDBACK,
  TIMELINE_INTEGRATIONS,
} from "@/mock/tools";

/* ── Types ──────────────────────────────────────────────────────────────────── */

type Selections = TimelineSelections;
const EMPTY = EMPTY_TIMELINE;

/* ── Recap chips — shows previous answers above the current step ────────── */

function RecapChips({ step, sel }: { step: number; sel: Selections }) {
  if (step === 0) return null;
  const chips: { label: string; value: string }[] = [];
  if (step > 0 && sel.projectTypes.length)
    chips.push({ label: "Building", value: sel.projectTypes.map((id) => TIMELINE_PROJECT_TYPES.find((t) => t.id === id)?.label ?? id).join(", ") });
  if (step > 1 && sel.features.length)
    chips.push({ label: "Features", value: `${sel.features.length} selected` });
  if (step > 2 && sel.readiness)
    chips.push({ label: "Design", value: TIMELINE_READINESS.find((r) => r.id === sel.readiness)?.label ?? sel.readiness });
  if (step > 3 && sel.feedback)
    chips.push({ label: "Feedback", value: TIMELINE_FEEDBACK.find((f) => f.id === sel.feedback)?.label ?? sel.feedback });
  if (step > 4 && sel.integrations.length)
    chips.push({ label: "Integrations", value: `${sel.integrations.length} selected` });
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {chips.map(({ label, value }) => (
        <span key={label} className="flex items-center gap-1.5 text-[11px] rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[var(--ink-faint)]">
          <span className="text-[var(--ink-faint)]">{label}:</span>
          <span className="font-medium text-[var(--ink)]/75 max-w-[140px] truncate">{value}</span>
        </span>
      ))}
    </div>
  );
}

const STEPS = ["Project type", "Features", "Design readiness", "Feedback speed", "Integrations", "Your timeline"];
const RESULT_STEP = 5;

/* ── Helpers ────────────────────────────────────────────────────────────────── */

function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}


/* ── Phase Bar ──────────────────────────────────────────────────────────────── */

const PHASE_COLORS: Record<string, string> = {
  Discovery:   "bg-violet-500/70",
  Design:      "bg-sky-500/70",
  Development: "bg-emerald-500/70",
  "QA & Test": "bg-amber-500/70",
  Launch:      "bg-rose-400/70",
};

function PhaseBar({
  phases,
}: {
  phases: { name: string; min: number; max: number }[];
}) {
  const total = phases.reduce((s, p) => s + p.max, 0);
  return (
    <div className="space-y-3">
      {phases.map((p, i) => {
        const widthPct = (p.max / total) * 100;
        const color    = PHASE_COLORS[p.name] ?? "bg-[var(--brand)]/60";
        return (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3"
          >
            <span className="w-28 shrink-0 text-xs text-[var(--ink-faint)] text-right">{p.name}</span>
            <div className="flex-1 h-5 bg-[var(--page)] rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${color}`}
                initial={{ width: 0 }}
                animate={{ width: `${widthPct}%` }}
                transition={{ delay: i * 0.08 + 0.1, duration: 0.5, ease: "easeOut" }}
              />
            </div>
            <span className="w-20 text-xs font-mono text-[var(--ink-faint)]">
              {p.min === p.max ? `${p.min}w` : `${p.min}–${p.max}w`}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────────── */

export function TimelineEstimator({ shared = null, initial = null }: { shared?: Selections | null; initial?: Partial<Selections> | null }) {
  const [step, setStep]       = useState(shared ? RESULT_STEP : 0);
  const [sel,  setSel]        = useState<Selections>(() => shared ?? { ...EMPTY, ...(initial ?? {}) });
  const [viewingShared, setViewingShared] = useState(!!shared);

  const set = <K extends keyof Selections>(k: K, v: Selections[K]) =>
    setSel((s) => ({ ...s, [k]: v }));

  const toggleProjectType = (id: string) =>
    set("projectTypes", sel.projectTypes.includes(id)
      ? sel.projectTypes.filter((t) => t !== id)
      : [...sel.projectTypes, id]);

  const toggleFeature = (id: string) =>
    set("features", sel.features.includes(id)
      ? sel.features.filter((f) => f !== id)
      : [...sel.features, id]);

  const toggleIntegration = (id: string) =>
    set("integrations", sel.integrations.includes(id)
      ? sel.integrations.filter((i) => i !== id)
      : [...sel.integrations, id]);

  /* ── Compute timeline from selections ───────── */
  const result = useMemo(() => computeTimeline(sel), [sel]);

  /* ── Steps ────────────────────────────────────────────────────── */

  const stepValid = () => {
    if (step === 0) return sel.projectTypes.length > 0;
    if (step === 2) return !!sel.readiness;
    if (step === 3) return !!sel.feedback;
    return true;
  };

  const next = () => {
    if (!stepValid()) return;
    setStep((s) => Math.min(RESULT_STEP, s + 1));
    if (step === RESULT_STEP - 1) window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const back = () => setStep((s) => Math.max(0, s - 1));
  const reset = () => { setSel(EMPTY); setStep(0); setViewingShared(false); };

  const readable = () => ({
    projectTypes: TIMELINE_PROJECT_TYPES.filter((t) => sel.projectTypes.includes(t.id)).map((t) => t.label),
    features:     TIMELINE_FEATURES.filter((f) => sel.features.includes(f.id)).map((f) => f.label),
    readiness:    TIMELINE_READINESS.find((r) => r.id === sel.readiness)?.label ?? sel.readiness,
    feedback:     TIMELINE_FEEDBACK.find((f) => f.id === sel.feedback)?.label ?? sel.feedback,
    integrations: TIMELINE_INTEGRATIONS.filter((i) => sel.integrations.includes(i.id)).map((i) => i.label),
  });

  return (
    <div className="max-w-3xl mx-auto">

      {/* Progress */}
      <div className="flex items-center gap-2 mb-10 flex-wrap">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => i < step && setStep(i)}
              className={[
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all",
                i < step  ? "bg-[var(--brand)] text-[var(--page)] cursor-pointer" :
                i === step ? "bg-[var(--brand)]/20 text-[var(--brand)] border border-[var(--brand)]" :
                            "bg-[var(--border)] text-[var(--ink-faint)]",
              ].join(" ")}
            >
              {i < step ? <IconCheck size={12} /> : i + 1}
            </button>
            <span className={`hidden sm:block text-xs font-medium ${i === step ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="text-[var(--border)] text-xs">›</span>}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >

          {/* ── Step 0: Project type (multi-select) ──────────────────── */}
          {step === 0 && (
            <div>
              <RecapChips step={step} sel={sel} />
              <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2">What are you building?</h2>
              <div className="flex items-center gap-3 mb-6">
                <p className="text-sm text-[var(--ink-faint)]">Select everything that applies — combining types adjusts the timeline automatically.</p>
                <span className="shrink-0 text-[10px] font-mono text-[var(--ink-faint)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full">
                  Select all that apply
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {TIMELINE_PROJECT_TYPES.map((pt) => {
                  const on = sel.projectTypes.includes(pt.id);
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => toggleProjectType(pt.id)}
                      className={[
                        "flex items-start gap-3 rounded-xl border p-4 text-left transition-all active:scale-[0.98]",
                        on
                          ? "border-[var(--brand)] bg-[var(--brand)]/8 shadow-[0_0_16px_rgba(56,189,248,0.10)]"
                          : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                      ].join(" ")}
                    >
                      <span className={[
                        "flex h-5 w-5 shrink-0 mt-0.5 items-center justify-center rounded border transition-all",
                        on ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                      ].join(" ")}>
                        {on && <IconCheck size={11} className="text-[var(--page)]" />}
                      </span>
                      <span>
                        <span className="block font-heading font-semibold text-[var(--ink)] text-sm">{pt.label}</span>
                        <span className="block text-xs text-[var(--ink-faint)] mt-0.5">{pt.desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Live selection list */}
              {sel.projectTypes.length > 0 && (
                <div className="mt-4 rounded-xl border border-[var(--brand)]/20 bg-[var(--brand)]/5 px-4 py-3">
                  <p className="text-xs font-semibold text-[var(--brand)] mb-2">
                    {sel.projectTypes.length} type{sel.projectTypes.length > 1 ? "s" : ""} selected
                    {sel.projectTypes.length > 1 && <span className="font-normal text-[var(--ink-faint)] ml-2">— timelines combined automatically</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sel.projectTypes.map((id) => {
                      const pt = TIMELINE_PROJECT_TYPES.find((t) => t.id === id);
                      return (
                        <span key={id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)]/10 border border-[var(--brand)]/20 px-3 py-1 text-xs font-medium text-[var(--brand)]">
                          {pt?.label}
                          <button type="button" onClick={() => toggleProjectType(id)}
                            className="hover:text-[var(--ink)] transition-colors">×</button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Step 1: Features ──────────────────────────────────────── */}
          {step === 1 && (
            <div>
              <RecapChips step={step} sel={sel} />
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-display text-2xl font-extrabold text-[var(--ink)]">Which features do you need?</h2>
                {sel.features.length > 0 && (
                  <button type="button" onClick={() => set("features", [])}
                    className="text-xs text-[var(--ink-faint)] hover:text-rose-400 transition-colors shrink-0">
                    Clear all ({sel.features.length})
                  </button>
                )}
              </div>
              <p className="text-sm text-[var(--ink-faint)] mb-6">Select all that apply — click again to remove.</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {TIMELINE_FEATURES.map((f) => {
                  const on = sel.features.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleFeature(f.id)}
                      className={[
                        "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
                        on
                          ? "border-[var(--brand)] bg-[var(--brand)]/8"
                          : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                      ].join(" ")}
                    >
                      <span className={[
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-all",
                        on ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                      ].join(" ")}>
                        {on && <IconCheck size={11} className="text-[var(--page)]" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--ink)] leading-snug">{f.label}</p>
                        <p className="text-xs text-[var(--ink-faint)]">+{f.weeks < 1 ? `${f.weeks * 2} days` : `~${f.weeks} week${f.weeks !== 1 ? "s" : ""}`}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              {sel.features.length === 0 ? (
                <p className="mt-4 text-xs text-[var(--ink-faint)]">No features selected — skipping adds to the base timeline only.</p>
              ) : (
                <div className="mt-4 rounded-xl border border-[var(--brand)]/20 bg-[var(--brand)]/5 px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {sel.features.map((id) => {
                      const f = TIMELINE_FEATURES.find((f) => f.id === id);
                      return (
                        <span key={id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)]/10 border border-[var(--brand)]/20 px-3 py-1 text-xs font-medium text-[var(--brand)]">
                          {f?.label}
                          <button type="button" onClick={() => toggleFeature(id)}
                            className="font-bold opacity-60 hover:opacity-100 leading-none transition-opacity">×</button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Step 2: Design readiness ─────────────────────────────── */}
          {step === 2 && (
            <div>
              <RecapChips step={step} sel={sel} />
              <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2">How ready are your designs?</h2>
              <p className="text-sm text-[var(--ink-faint)] mb-6">Design work is one of the biggest timeline variables.</p>
              <div className="space-y-3">
                {TIMELINE_READINESS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => set("readiness", r.id)}
                    className={[
                      "flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all",
                      sel.readiness === r.id
                        ? "border-[var(--brand)] bg-[var(--brand)]/8"
                        : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                    ].join(" ")}
                  >
                    <span className={[
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                      sel.readiness === r.id ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                    ].join(" ")}>
                      {sel.readiness === r.id && <span className="block h-2 w-2 rounded-full bg-[var(--page)]" />}
                    </span>
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-heading font-semibold text-[var(--ink)] text-sm">{r.label}</span>
                        <span className={`font-mono text-xs ${r.weeksDelta < 0 ? "text-emerald-400" : r.weeksDelta > 0 ? "text-amber-400" : "text-[var(--ink-faint)]"}`}>
                          {r.weeksDelta < 0 ? `saves ${Math.abs(r.weeksDelta)} weeks` : r.weeksDelta > 0 ? `+${r.weeksDelta} weeks` : "no change"}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-faint)] mt-0.5">{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 3: Feedback speed ───────────────────────────────── */}
          {step === 3 && (
            <div>
              <RecapChips step={step} sel={sel} />
              <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2">How fast can your team give feedback?</h2>
              <p className="text-sm text-[var(--ink-faint)] mb-6">Slow feedback cycles are the #1 cause of project overruns.</p>
              <div className="space-y-3">
                {TIMELINE_FEEDBACK.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => set("feedback", f.id)}
                    className={[
                      "flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all",
                      sel.feedback === f.id
                        ? "border-[var(--brand)] bg-[var(--brand)]/8"
                        : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                    ].join(" ")}
                  >
                    <span className={[
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                      sel.feedback === f.id ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                    ].join(" ")}>
                      {sel.feedback === f.id && <span className="block h-2 w-2 rounded-full bg-[var(--page)]" />}
                    </span>
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-heading font-semibold text-[var(--ink)] text-sm">{f.label}</span>
                        <span className={`font-mono text-xs ${f.weeksDelta <= 0 ? "text-emerald-400" : "text-amber-400"}`}>
                          {f.weeksDelta < 0 ? `saves ${Math.abs(f.weeksDelta)} week` : f.weeksDelta > 0 ? `+${f.weeksDelta} weeks` : "baseline"}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-faint)] mt-0.5">{f.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 4: Integrations (multi-select) ─────────────────── */}
          {step === 4 && (
            <div>
              <RecapChips step={step} sel={sel} />
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-display text-2xl font-extrabold text-[var(--ink)]">Any complex integrations?</h2>
                {sel.integrations.length > 0 && (
                  <button type="button" onClick={() => set("integrations", [])}
                    className="text-xs text-[var(--ink-faint)] hover:text-rose-400 transition-colors shrink-0">
                    Clear all ({sel.integrations.length})
                  </button>
                )}
              </div>
              <p className="text-sm text-[var(--ink-faint)] mb-1">Select all that apply. If none apply, just continue — standard integrations add no extra time.</p>
              <span className="inline-block mb-6 text-[10px] font-mono text-[var(--ink-faint)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded-full">
                Select all that apply
              </span>
              <div className="space-y-3">
                {TIMELINE_INTEGRATIONS.filter((i) => i.id !== "standard").map((intg) => {
                  const on = sel.integrations.includes(intg.id);
                  return (
                  <button
                    key={intg.id}
                    type="button"
                    onClick={() => toggleIntegration(intg.id)}
                    className={[
                      "flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all",
                      on
                        ? "border-[var(--brand)] bg-[var(--brand)]/8"
                        : "border-[var(--border)] hover:border-[var(--brand)]/40 bg-[var(--surface)]",
                    ].join(" ")}
                  >
                    <span className={[
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-all",
                      on ? "bg-[var(--brand)] border-[var(--brand)]" : "border-[var(--border)]",
                    ].join(" ")}>
                      {on && <IconCheck size={11} className="text-[var(--page)]" />}
                    </span>
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="font-heading font-semibold text-[var(--ink)] text-sm">{intg.label}</span>
                        <span className="font-mono text-xs text-amber-400">+{intg.weeksDelta} weeks</span>
                      </div>
                      <p className="text-xs text-[var(--ink-faint)] mt-0.5">{intg.desc}</p>
                    </div>
                  </button>
                  );
                })}
              </div>
              {sel.integrations.length === 0 ? (
                <p className="text-xs text-[var(--ink-faint)] mt-3">No selection = standard integrations only (Paystack, Supabase, etc.) — no extra time added.</p>
              ) : (
                <div className="mt-4 rounded-xl border border-[var(--brand)]/20 bg-[var(--brand)]/5 px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-[var(--brand)]">{sel.integrations.length} integration{sel.integrations.length > 1 ? "s" : ""} selected</p>
                    <button type="button" onClick={() => set("integrations", [])}
                      className="text-xs text-[var(--ink-faint)] hover:text-rose-400 transition-colors">
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sel.integrations.map((id) => {
                      const intg = TIMELINE_INTEGRATIONS.find((i) => i.id === id);
                      return (
                        <span key={id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)]/10 border border-[var(--brand)]/20 px-3 py-1 text-xs font-medium text-[var(--brand)]">
                          {intg?.label}
                          <button type="button" onClick={() => toggleIntegration(id)}
                            className="font-bold opacity-60 hover:opacity-100 leading-none transition-opacity">×</button>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Results ──────────────────────────────────────────────── */}
          {step === RESULT_STEP && result && (
            <div className="space-y-8">
              {viewingShared && <SharedBanner onStart={reset} />}
              {/* Headline */}
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--brand)] mb-2">Your estimate</p>
                <h2 className="font-display text-4xl font-extrabold text-[var(--ink)] mb-1">
                  {result.totalMin === result.totalMax
                    ? `${result.totalMin} weeks`
                    : `${result.totalMin}–${result.totalMax} weeks`}
                </h2>
                <p className="text-[var(--ink-faint)] text-sm">
                  {TIMELINE_PROJECT_TYPES.filter((t) => sel.projectTypes.includes(t.id)).map((t) => t.label).join(" + ")} ·{" "}
                  {sel.features.length} feature{sel.features.length !== 1 ? "s" : ""}
                </p>
              </div>

              {/* Phase bar */}
              <div>
                <h3 className="font-heading font-semibold text-[var(--ink)] text-sm mb-4">Phase breakdown</h3>
                <PhaseBar phases={result.phases} />
              </div>

              {/* Possible launch dates */}
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { label: "Rushed", icon: "⚡", date: result.fastLaunch,    note: "All parties move fast, designs ready",   color: "border-amber-400/30 bg-amber-500/5" },
                  { label: "Normal", icon: "📅", date: result.normalLaunch,  note: "Standard delivery at our recommended pace", color: "border-[var(--brand)]/40 bg-[var(--brand)]/5" },
                  { label: "Relaxed", icon: "🌿", date: result.relaxedLaunch, note: "Flexible scope, no rush, lower cost",    color: "border-emerald-400/30 bg-emerald-500/5" },
                ].map(({ label, icon, date, note, color }) => (
                  <div key={label} className={`rounded-xl border p-4 ${color}`}>
                    <p className="text-lg mb-1">{icon}</p>
                    <p className="font-heading font-semibold text-[var(--ink)] text-sm">{label}</p>
                    <p className="font-mono text-xs text-[var(--brand)] mt-1">{formatDate(date)}</p>
                    <p className="text-[11px] text-[var(--ink-faint)] mt-1.5 leading-snug">{note}</p>
                  </div>
                ))}
              </div>

              {/* What speeds it up / slows it down */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4">
                  <p className="font-heading font-semibold text-emerald-400 text-xs mb-3 uppercase tracking-wide">What speeds it up</p>
                  <ul className="space-y-1.5">
                    {["Figma designs ready on day one", "Responsive within 24 hours on reviews", "All content ready before dev starts", "One clear decision-maker on your side", "Standard integrations only (Paystack etc.)"].map((t) => (
                      <li key={t} className="flex items-start gap-2 text-xs text-[var(--ink)]/60">
                        <IconCheck size={11} className="text-emerald-400 shrink-0 mt-0.5" />{t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
                  <p className="font-heading font-semibold text-amber-400 text-xs mb-3 uppercase tracking-wide">What adds weeks</p>
                  <ul className="space-y-1.5">
                    {["Scope changes mid-development", "Slow feedback or committee sign-offs", "Government / CBN API onboarding", "Unclear requirements at discovery", "Third-party delays (app store, banks)"].map((t) => (
                      <li key={t} className="flex items-start gap-2 text-xs text-[var(--ink)]/60">
                        <IconAlertCircle size={11} className="text-amber-400 shrink-0 mt-0.5" />{t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <ResultActions
                tool="timeline-estimator"
                answers={sel}
                shareText={`My build timeline: ${result.totalMin}–${result.totalMax} weeks. Plan yours:`}
                summary={{ totalMin: result.totalMin, totalMax: result.totalMax, normalLaunch: result.normalLaunch.toLocaleDateString("en-GB") }}
                selections={readable()}
                primary={{
                  label: "Lock in dates with a fixed quote",
                  hint: "Milestone dates go into the contract, and you see progress every week.",
                  href: quoteHref({ from: "Timeline Estimator", note: `${readable().projectTypes.join(" + ")}; ${sel.features.length} features; estimate ${result.totalMin}-${result.totalMax} weeks.`, features: readable().features }),
                }}
                next={[
                  { label: "What will it cost?", hint: "Cost Estimator, with your answers", href: `/tools/cost-estimator?type=${sel.projectTypes[0] ?? "webapp"}&features=${sel.features.join(",")}&from=timeline-estimator` },
                  { label: "Pick the right tech stack", hint: "Stack Picker", href: "/tools/stack-picker" },
                ]}
                onReset={reset}
              />

              {/* Disclaimer */}
              <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">
                This is a rule-based estimate — phase durations and deltas modeled on typical project patterns, not a live database. Actual timelines depend on scope clarity, third-party dependencies, and stakeholder availability. A signed scope from our quote wizard will include contractual milestone dates.
              </p>
            </div>
          )}

        </motion.div>
      </AnimatePresence>

      {/* Nav buttons */}
      {step < RESULT_STEP && (
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="text-sm text-[var(--ink-faint)] hover:text-[var(--ink)] disabled:opacity-0 transition-all"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={next}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand)] px-7 font-heading font-semibold text-sm text-[var(--page)] hover:opacity-90 transition-all active:scale-95"
          >
            {step === 4 ? (
              <><IconCalendar size={14} /> Show my timeline</>
            ) : step === 1 ? (
              sel.features.length === 0 ? "Skip features →" : `Continue with ${sel.features.length} feature${sel.features.length > 1 ? "s" : ""} →`
            ) : "Continue →"}
          </button>
        </div>
      )}
    </div>
  );
}
