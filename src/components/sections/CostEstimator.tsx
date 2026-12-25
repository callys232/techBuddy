"use client";

import { useState } from "react";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { PROJECT_TYPES, FEATURE_ADDONS, TIMELINE_MULTIPLIERS } from "@/mock/tools";
import { captureToolLead } from "@/lib/captureToolLead";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";
import { costToTimelineParams, type CostSelection } from "@/lib/toolChain";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { waHref } from "@/lib/site";
import { MobileResultBar } from "@/components/tools/MobileResultBar";
import { useRememberedInputs, isObj, oneOf } from "@/lib/rememberInputs";


function fmt(n: number) {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

export function CostEstimator({ initial = null, carriedFrom = null }: { initial?: CostSelection | null; carriedFrom?: string | null }) {
  const [projectType, setProjectType] = useState(initial?.type ?? PROJECT_TYPES[0].id);
  const [features,    setFeatures]    = useState<string[]>(initial?.features ?? []);
  const [timeline,    setTimeline]    = useState(initial?.timeline ?? TIMELINE_MULTIPLIERS[1].id);
  // A carried-over selection (from another tool) wins over what was saved here.
  useRememberedInputs(
    "cost-estimator",
    { type: projectType, features, timeline },
    (s) => { setProjectType(s.type); setFeatures(s.features); setTimeline(s.timeline); },
    (raw) => {
      if (!isObj(raw)) return null;
      const t = oneOf(raw.type, PROJECT_TYPES.map((x) => x.id));
      const tl = oneOf(raw.timeline, TIMELINE_MULTIPLIERS.map((x) => x.id));
      const ids = FEATURE_ADDONS.map((x) => x.id);
      const f = Array.isArray(raw.features) ? raw.features.filter((x): x is string => typeof x === "string" && ids.includes(x)) : null;
      return t && tl && f ? { type: t, features: f, timeline: tl } : null;
    },
    !!initial,
  );

  /* ── Computed estimate ──────────────────────────────────────────────────── */
  const base         = PROJECT_TYPES.find((p) => p.id === projectType)?.base ?? 0;
  const featureTotal = FEATURE_ADDONS.filter((f) => features.includes(f.id)).reduce((s, f) => s + f.cost, 0);
  const mult         = TIMELINE_MULTIPLIERS.find((t) => t.id === timeline)?.mult ?? 1;
  const raw          = (base + featureTotal) * mult;
  const low          = raw * 0.85;
  const high         = raw * 1.2;

  const selectionsSummary = () => ({
    projectType:  PROJECT_TYPES.find((p) => p.id === projectType)?.label ?? projectType,
    features:     FEATURE_ADDONS.filter((f) => features.includes(f.id)).map((f) => f.label),
    timeline:     TIMELINE_MULTIPLIERS.find((t) => t.id === timeline)?.label ?? timeline,
  });
  const resultSummary = () => ({ low: Math.round(low), high: Math.round(high), mid: Math.round(raw) });

  const toggleFeature = (id: string) =>
    setFeatures((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  const handleWhatsApp = () => {
    captureToolLead({
      tool: "cost-estimator", source: "whatsapp-click",
      selections: selectionsSummary(), result: resultSummary(),
    });
    const msg = [
      `Hi TechBuddy! Cost Estimator result:`,
      `Project: ${PROJECT_TYPES.find((p) => p.id === projectType)?.label}`,
      features.length ? `Features: ${FEATURE_ADDONS.filter((f) => features.includes(f.id)).map((f) => f.label).join(", ")}` : null,
      `Timeline: ${TIMELINE_MULTIPLIERS.find((t) => t.id === timeline)?.label}`,
      `Estimate: ${fmt(low)} – ${fmt(high)}`,
      `I'd like to get an exact quote.`,
    ].filter(Boolean).join("\n");
    window.open(waHref(msg), "_blank");
  };

  const summary = selectionsSummary();

  return (
    <div className="space-y-10">
    {carriedFrom && (
      <p className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-[13.5px] text-[var(--ink-muted)]">
        We&apos;ve filled this in from your {carriedFrom} answers. Change anything you like.
      </p>
    )}
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start [&>*]:min-w-0">

      {/* ── Left: inputs ─────────────────────────────────────────────────── */}
      <div className="space-y-8">

        {/* Project type */}
        <div>
          <p className="font-heading font-semibold text-[var(--ink)] mb-3">What are you building?</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {PROJECT_TYPES.map((p) => (
              <button key={p.id} type="button" onClick={() => setProjectType(p.id)}
                className={[
                  "rounded-xl border px-4 py-3 text-sm font-medium text-left transition-all active:scale-[0.97]",
                  projectType === p.id
                    ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                    : "border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                ].join(" ")}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Feature addons */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="font-heading font-semibold text-[var(--ink)]">Features you need</p>
            {features.length > 0 && (
              <button type="button" onClick={() => setFeatures([])}
                className="text-xs text-[var(--ink-faint)] hover:text-rose-400 transition-colors">
                Clear all ({features.length})
              </button>
            )}
          </div>
          <p className="text-xs text-[var(--ink-faint)] mb-3">Select all that apply — click again to remove</p>
          <div className="flex flex-wrap gap-2">
            {FEATURE_ADDONS.map((f) => {
              const on = features.includes(f.id);
              return (
                <button key={f.id} type="button" onClick={() => toggleFeature(f.id)}
                  className={[
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 min-h-11 sm:min-h-0 py-2.5 sm:py-1.5 text-xs font-medium transition-all active:scale-95",
                    on
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                      : "border-[var(--border)] text-[var(--ink-faint)] hover:border-[var(--brand)]/40",
                  ].join(" ")}>
                  {f.label}
                  {on
                    ? <span className="opacity-60 hover:opacity-100 font-bold leading-none">×</span>
                    : <span className="text-[11px] text-[var(--ink-faint)]">+{(f.cost / 1000).toFixed(0)}k</span>
                  }
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline */}
        <div>
          <p className="font-heading font-semibold text-[var(--ink)] mb-3">Timeline</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TIMELINE_MULTIPLIERS.map((t) => (
              <button key={t.id} type="button" onClick={() => setTimeline(t.id)}
                className={[
                  "rounded-xl border px-3 py-3 text-xs font-medium text-left transition-all",
                  timeline === t.id
                    ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                    : "border-[var(--border)] text-[var(--ink-faint)] hover:border-[var(--brand)]/40",
                ].join(" ")}>
                {t.label}
                {t.id === "asap"    && <span className="block text-[11px] mt-1 text-[var(--ink-faint)]">+40% urgency fee</span>}
                {t.id === "relaxed" && <span className="block text-[11px] mt-1 text-[var(--ink-faint)]">12% discount</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right: result card ──────────────────────────────────────────────── */}
      <MobileResultBar targetId="tool-result" label="Estimated range" value={`${fmt(low)} – ${fmt(high)}`} />
      <div id="tool-result" className="card p-6 sticky top-24 scroll-mt-24 space-y-5">

        {/* Estimate */}
        <div>
          <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.25em] mb-4">
            Estimated range
          </p>
          <p className="font-display text-3xl font-extrabold text-[var(--ink)] leading-none mb-1">{fmt(low)}</p>
          <p className="font-display text-lg text-[var(--ink-faint)]">– {fmt(high)}</p>
          <CurrencyApprox ngn={low} ngnMax={high} className="block text-xs text-[var(--ink-faint)] mt-1.5" />
        </div>

        {/* Breakdown */}
        <div className="space-y-2 text-xs text-[var(--ink-faint)]">
          <div className="flex justify-between">
            <span>Base ({PROJECT_TYPES.find((p) => p.id === projectType)?.label})</span>
            <span>{fmt(base)}</span>
          </div>
          {features.length > 0 && (
            <div className="flex justify-between">
              <span>Features ({features.length})</span>
              <span>+{fmt(featureTotal)}</span>
            </div>
          )}
          {timeline !== "short" && (
            <div className="flex justify-between">
              <span>Timeline adjustment</span>
              <span>{mult > 1 ? "+" : ""}{Math.round((mult - 1) * 100)}%</span>
            </div>
          )}
          <div className="border-t border-[var(--border)] pt-2 flex justify-between font-semibold text-[var(--ink)]/70">
            <span>Midpoint</span>
            <span>{fmt(raw)}</span>
          </div>
        </div>

        <p className="text-[10px] text-[var(--ink-faint)] leading-relaxed">
          Ballpark estimate based on average project complexity. Your actual quote may vary.
        </p>

        <div className="space-y-2">
          <button type="button" onClick={handleWhatsApp}
            className="flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--ink-muted)] hover:border-[#25D366] hover:text-[#25D366] transition-all w-full">
            <IconBrandWhatsapp size={14} />
            Send this to WhatsApp
          </button>
        </div>
      </div>
    </div>

    <ResultActions
      tool="cost-estimator"
      answers={{ type: projectType, features, timeline }}
      shareText={`My build estimate: ${fmt(low)} – ${fmt(high)} for a ${summary.projectType.toLowerCase()}. Estimate yours:`}
      summary={resultSummary()}
      selections={summary}
      primary={{
        label: "Turn this into a fixed price",
        hint: "Free call, then an exact price in writing. You pay per milestone.",
        href: quoteHref({ from: "Cost Estimator", note: `${summary.projectType}; ${summary.features.join(", ") || "no extra features"}; ${summary.timeline}. Estimate ${fmt(low)} - ${fmt(high)}.`, budget: raw, features: summary.features }),
      }}
      next={[
        { label: "How long will it take?", hint: "Timeline Estimator, with your answers", href: `/tools/timeline-estimator?${costToTimelineParams(projectType, features)}` },
        { label: "Build it or buy a ready-made tool?", hint: "Build vs Buy", href: "/tools/build-vs-buy" },
      ]}
    />
    </div>
  );
}
