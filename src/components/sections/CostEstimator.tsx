"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { PROJECT_TYPES, FEATURE_ADDONS, TIMELINE_MULTIPLIERS } from "@/mock/tools";
import { captureToolLead } from "@/lib/captureToolLead";
import { validateContact } from "@/lib/validate";
import { CategoryPicker, type Category } from "@/components/ui/CategoryPicker";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { MobileResultBar } from "@/components/ui/MobileResultBar";
import { SimpleContactCapture } from "@/components/ui/SimpleContactCapture";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

function fmt(n: number) {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

export function CostEstimator() {
  const router = useRouter();

  const [projectType, setProjectType] = useState(PROJECT_TYPES[0].id);
  const [features, setFeatures] = useState<string[]>([]);
  const [timeline, setTimeline] = useState(TIMELINE_MULTIPLIERS[1].id);
  const [contact, setContact] = useState("");
  const [category, setCategory] = useState<Category>("");
  const [captured, setCaptured] = useState(false);
  const [capBusy, setCapBusy] = useState(false);

  /* ── Computed estimate ──────────────────────────────────────────────────── */
  const base = PROJECT_TYPES.find((p) => p.id === projectType)?.base ?? 0;
  const featureTotal = FEATURE_ADDONS.filter((f) => features.includes(f.id)).reduce((s, f) => s + f.cost, 0);
  const mult = TIMELINE_MULTIPLIERS.find((t) => t.id === timeline)?.mult ?? 1;
  const raw = (base + featureTotal) * mult;
  const low = raw * 0.85;
  const high = raw * 1.2;

  const selectionsSummary = () => ({
    projectType: PROJECT_TYPES.find((p) => p.id === projectType)?.label ?? projectType,
    features: FEATURE_ADDONS.filter((f) => features.includes(f.id)).map((f) => f.label),
    timeline: TIMELINE_MULTIPLIERS.find((t) => t.id === timeline)?.label ?? timeline,
  });
  const resultSummary = () => ({ low: Math.round(low), high: Math.round(high), mid: Math.round(raw) });

  const toggleFeature = (id: string) =>
    setFeatures((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));

  const hasValidContact = !validateContact(contact);

  const handleSaveContact = async (value: string) => {
    setCapBusy(true);
    captureToolLead({
      tool: "cost-estimator",
      source: "email-capture",
      email: value,
      selections: { ...selectionsSummary(), category },
      result: resultSummary(),
    });
    await new Promise((r) => setTimeout(r, 350));
    setCaptured(true);
    setCapBusy(false);
  };

  const handleQuote = () => {
    captureToolLead({
      tool: "cost-estimator",
      source: "quote-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: { ...selectionsSummary(), category },
      result: resultSummary(),
    });
    const p = new URLSearchParams({
      service: projectType,
      features: features.join(","),
      budget: String(Math.round(raw)),
    });
    router.push(`/quote?${p}`);
  };

  const handleWhatsApp = () => {
    captureToolLead({
      tool: "cost-estimator",
      source: "whatsapp-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: { ...selectionsSummary(), category },
      result: resultSummary(),
    });
    const msg = [
      `Hi TechBuddy! I calculated a project estimate on your website:`,
      `• Project Type: ${PROJECT_TYPES.find((p) => p.id === projectType)?.label}`,
      features.length ? `• Features: ${FEATURE_ADDONS.filter((f) => features.includes(f.id)).map((f) => f.label).join(", ")}` : null,
      `• Timeline: ${TIMELINE_MULTIPLIERS.find((t) => t.id === timeline)?.label}`,
      `• Estimated Budget: ${fmt(low)} – ${fmt(high)}`,
      hasValidContact ? `• My Contact: ${contact.trim()}` : null,
      `Can we discuss moving forward with this?`,
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div>
      <MobileResultBar
        label="Live estimate"
        value={`${fmt(low)} – ${fmt(high)}`}
        sublabel={`${PROJECT_TYPES.find((p) => p.id === projectType)?.label} · ${features.length} add-ons`}
        targetId="cost-estimator-result"
        actionLabel="Get quote"
      />

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 items-start">
        {/* ── Left: 3 simple steps ────────────────────────────────────────── */}
        <div className="space-y-8">
          {/* Step 1: Project type */}
          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">1</span>
              What are you building?
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PROJECT_TYPES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProjectType(p.id)}
                  className={[
                    "rounded-xl border px-3.5 py-3 text-sm font-medium text-left transition-all active:scale-[0.97]",
                    projectType === p.id
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                  ].join(" ")}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Feature addons */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="font-heading font-semibold text-[var(--ink)] flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">2</span>
                Features you need
              </p>
              {features.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFeatures([])}
                  className="text-xs font-medium text-[var(--ink-muted)] hover:text-rose-500 transition-colors"
                >
                  Clear ({features.length})
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--ink-muted)] mb-3">Tap any feature to add or remove it</p>
            <div className="flex flex-wrap gap-2">
              {FEATURE_ADDONS.map((f) => {
                const on = features.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFeature(f.id)}
                    className={[
                      "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all active:scale-95",
                      on
                        ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/40",
                    ].join(" ")}
                  >
                    {f.label}
                    {on ? (
                      <span className="opacity-70 font-bold leading-none">×</span>
                    ) : (
                      <span className="opacity-50 text-[10px]">+{(f.cost / 1000).toFixed(0)}k</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Timeline */}
          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">3</span>
              How fast do you want to launch?
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {TIMELINE_MULTIPLIERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTimeline(t.id)}
                  className={[
                    "rounded-xl border px-3 py-3 text-xs font-medium text-left transition-all",
                    timeline === t.id
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/40",
                  ].join(" ")}
                >
                  {t.label}
                  {t.id === "asap" && <span className="block text-[10px] mt-1 opacity-70">+40% rush</span>}
                  {t.id === "relaxed" && <span className="block text-[10px] mt-1 opacity-70">12% savings</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: result card ────────────────────────────────────────────── */}
        <div id="cost-estimator-result" className="card p-5 sm:p-6 sticky top-32 scroll-mt-32 space-y-5">
          <div>
            <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em] font-semibold mb-3">
              Estimated range
            </p>
            <p className="font-display text-3xl font-extrabold text-[var(--ink)] leading-none mb-1">{fmt(low)}</p>
            <p className="font-display text-lg text-[var(--ink-muted)]">– {fmt(high)}</p>
            <CurrencyApprox ngn={low} ngnMax={high} className="block text-xs text-[var(--ink-faint)] mt-1.5" />
          </div>

          <div className="space-y-2 text-xs text-[var(--ink-muted)]">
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
            <div className="border-t border-[var(--border)] pt-2 flex justify-between font-semibold text-[var(--ink)]">
              <span>Midpoint</span>
              <span>{fmt(raw)}</span>
            </div>
          </div>

          {/* Primary instant CTAs — zero gate */}
          <div className="space-y-2">
            <button type="button" onClick={handleQuote} className="btn-primary h-11 text-sm w-full">
              Get exact quote →
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/8 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366]/15 transition-all w-full"
            >
              <IconBrandWhatsapp size={16} />
              Send estimate on WhatsApp
            </button>
          </div>

          {/* Optional email or phone save */}
          <SimpleContactCapture
            value={contact}
            onChange={setContact}
            onSubmit={handleSaveContact}
            captured={captured}
            busy={capBusy}
          >
            <div className="mt-3 pt-3 border-t border-[var(--border)]">
              <CategoryPicker value={category} onChange={setCategory} label="Your industry (optional)" />
            </div>
          </SimpleContactCapture>

          <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">
            Ballpark estimate based on real builds. Final scope depends on design depth and integrations.
          </p>
        </div>
      </div>
    </div>
  );
}
