"use client";

import { getAttribution } from "@/lib/attribution";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { StepWizard } from "@/components/ui/StepWizard";
import { TemplateCard } from "@/components/ui/TemplateCard";
import { ToastNotification, ToastContainer } from "@/components/ui/ToastNotification";
import { IconCheck } from "@tabler/icons-react";
import {
  WIZARD_STEPS,
  PAIN_CHIPS,
  SCOPE_FEATURES,
  TIMELINE_OPTIONS,
  CONTACT_METHODS,
  REFERRAL_SOURCES,
  QUOTE_TEMPLATES,
  BRAND_COLOR_SWATCHES,
  BUDGET_MIN,
  BUDGET_MAX,
  BUDGET_STEP,
  BUDGET_DEFAULT,
  estimateQuotePrice,
} from "@/mock/quote";
import { formatPriceRange } from "@/mock/templates";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { serverError } from "@/lib/validate";

interface FormData {
  pains: string[];
  template: string;
  budget: number;
  timeline: string;
  features: string[];
  colors: string[];
  name: string;
  email: string;
  whatsapp: string;
  company: string;
  source: string;
  contactMethod: string;
  details: string;
}

export interface QuotePrefill {
  budget?: number;
  features?: string[];
  /** Which tool sent them here, e.g. "Cost Estimator". */
  from?: string;
  /** A one-line summary of their tool result. */
  note?: string;
}

const DRAFT_KEY = "tb_quote_draft";
const noSubscribe = () => () => {};
const readDraft = (): string | null => { try { return localStorage.getItem(DRAFT_KEY); } catch { return null; } };
function parseDraft(raw: string | null): { step: number; form: Partial<FormData> } | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== "object" || typeof d.step !== "number" || typeof d.form !== "object") return null;
    return { step: Math.min(Math.max(0, Math.floor(d.step)), WIZARD_STEPS.length - 1), form: d.form };
  } catch { return null; }
}

export function QuoteWizard({ prefill = null }: { prefill?: QuotePrefill | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [form, setForm] = useState<FormData>({
    pains: [],
    template: "",
    budget: prefill?.budget ? Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, Math.round(prefill.budget / BUDGET_STEP) * BUDGET_STEP)) : BUDGET_DEFAULT,
    timeline: TIMELINE_OPTIONS[1],
    features: prefill?.features ?? [],
    colors: [],
    name: "",
    email: "",
    whatsapp: "",
    company: "",
    source: "",
    contactMethod: CONTACT_METHODS[1],
    details: "",
  });

  const togglePain = (chip: string) =>
    setForm((f) => ({
      ...f,
      pains: f.pains.includes(chip)
        ? f.pains.filter((c) => c !== chip)
        : [...f.pains, chip],
    }));

  const toggleFeature = (feat: string) =>
    setForm((f) => ({
      ...f,
      features: f.features.includes(feat)
        ? f.features.filter((c) => c !== feat)
        : [...f.features, feat],
    }));

  const toggleColor = (hex: string) =>
    setForm((f) => ({
      ...f,
      colors: f.colors.includes(hex)
        ? f.colors.filter((c) => c !== hex)
        : f.colors.length >= 3 ? f.colors : [...f.colors, hex],
    }));

  const budgetDisplay = (v: number) =>
    v >= BUDGET_MAX ? "₦50M+" : `₦${(v / 1_000_000).toFixed(1)}M`;

  const estimate = estimateQuotePrice(form.template, form.features);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Free-text notes and the tool result ride along in pain points, so
        // they reach the team without a database change.
        body: JSON.stringify({
          ...form,
          pains: [
            ...form.pains,
            ...(form.details.trim() ? [`In their words: ${form.details.trim().slice(0, 1000)}`] : []),
            ...(prefill?.note ? [`From ${prefill.from ?? "a free tool"}: ${prefill.note}`] : []),
          ],
          details: undefined,
          attribution: getAttribution(),
        }),
      });
      if (!res.ok) {
        setToast({ type: "error", message: await serverError(res) });
        setSubmitting(false);
        return;
      }
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
      router.push("/quote/confirm");
    } catch {
      setToast({ type: "error", message: "You seem to be offline. Check your connection and try again." });
      setSubmitting(false);
    }
  };

  // Keep a draft on this device so a visitor who leaves can pick up again.
  useEffect(() => {
    if (step === 0 && !form.pains.length && !form.details && !form.name) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, form })); } catch { /* storage full or blocked */ }
  }, [step, form]);
  const savedDraft = useSyncExternalStore(noSubscribe, readDraft, () => null);
  const [draftDismissed, setDraftDismissed] = useState(false);
  const showResume = !!savedDraft && !draftDismissed && step === 0 && !form.pains.length && !form.details;

  const resume = () => {
    const d = parseDraft(savedDraft);
    if (d) { setForm((f) => ({ ...f, ...d.form })); setStep(d.step); }
    setDraftDismissed(true);
  };

  return (
    <>
      {showResume && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--brand)]/30 bg-[var(--brand)]/5 px-5 py-4">
          <p className="text-[14px] text-[var(--ink)]">You started a request earlier. Pick up where you left off?</p>
          <div className="flex gap-2">
            <button type="button" onClick={resume} className="btn-primary h-11 px-4 text-[13px]">Continue</button>
            <button type="button" onClick={() => { localStorage.removeItem(DRAFT_KEY); setDraftDismissed(true); }} className="btn-ghost h-11 px-4 text-[13px]">Start fresh</button>
          </div>
        </div>
      )}
      {prefill?.note && (
        <div className="mb-4 rounded-2xl border border-[var(--brand)]/30 bg-[var(--brand)]/5 px-5 py-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--brand)]">From your {prefill.from ?? "tool"} result</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-muted)]">{prefill.note}</p>
          <p className="mt-1.5 text-[12.5px] text-[var(--ink-faint)]">We&apos;ll include this with your request, so you don&apos;t need to repeat it.</p>
        </div>
      )}
      <div className="glass rounded-2xl border border-[var(--border)] p-5 sm:p-8">
        <StepWizard steps={WIZARD_STEPS} currentStep={step} onStepChange={setStep}>
          {/* Step 0 — Pain Points */}
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--ink)] mb-2">
                  What&apos;s your main challenge?
                </h2>
                <p className="text-sm text-[var(--ink-faint)]">Select all that apply.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {PAIN_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => togglePain(chip)}
                    className={[
                      "rounded-full border px-4 py-2.5 sm:py-1.5 text-sm font-medium transition-all active:scale-95",
                      form.pains.includes(chip)
                        ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                        : "border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)]/50",
                    ].join(" ")}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <label htmlFor="quote-details" className="sr-only">Describe your challenge in your own words</label>
              <textarea
                id="quote-details"
                rows={3}
                value={form.details}
                onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                maxLength={1000}
                placeholder="Or describe it in your own words..."
                className="w-full rounded-lg border border-[var(--border)] bg-transparent px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors resize-none"
              />
            </div>
          )}

          {/* Step 1 — Template */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--ink)] mb-2">
                  Start with a template?
                </h2>
                <p className="text-sm text-[var(--ink-faint)]">Or go fully custom.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {QUOTE_TEMPLATES.map((t) => (
                  <div key={t.name} className="relative">
                    {form.template === t.name && (
                      <span className="absolute -top-2 -right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]">
                        <IconCheck size={13} className="text-[var(--page)]" />
                      </span>
                    )}
                    <TemplateCard
                      {...t}
                      onSelect={() => setForm((f) => ({ ...f, template: t.name }))}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, template: "custom" }))}
                  className={[
                    "flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed p-8 transition-all",
                    form.template === "custom"
                      ? "border-[var(--brand)] bg-[var(--brand)]/5"
                      : "border-[var(--border)] hover:border-[var(--brand)]/50",
                  ].join(" ")}
                >
                  <p className="font-display font-bold text-[var(--ink)]">I want something custom</p>
                </button>
              </div>
            </div>
          )}

          {/* Step 2 — Scope */}
          {step === 2 && (
            <div className="space-y-8">
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Scope & Budget</h2>

              {/* Live computed estimate — updates as template/features change */}
              <div className="rounded-xl border border-[var(--brand)]/30 bg-[var(--brand)]/5 px-5 py-4">
                <p className="text-xs text-[var(--ink-faint)] mb-1">Based on your template and features so far</p>
                <p className="font-display text-xl font-extrabold text-[var(--brand)]">
                  {formatPriceRange(estimate)}
                </p>
              </div>

              <div>
                <label className="text-sm font-semibold text-[var(--ink)] block mb-3">
                  Budget: <span className="text-[var(--brand)]">{budgetDisplay(form.budget)}</span>
                  <CurrencyApprox ngn={form.budget} className="ml-2 text-xs text-[var(--ink-faint)] font-normal" />
                </label>
                <input
                  type="range"
                  min={BUDGET_MIN}
                  max={BUDGET_MAX}
                  step={BUDGET_STEP}
                  value={form.budget}
                  title="Budget range"
                  aria-label="Budget range"
                  onChange={(e) => setForm((f) => ({ ...f, budget: Number(e.target.value) }))}
                  className="w-full accent-[var(--brand)]"
                />
                <div className="flex justify-between text-xs text-[var(--ink-faint)] mt-1">
                  <span>₦500k</span><span>₦50M+</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[var(--ink)] block mb-3">Timeline</label>
                <div className="flex flex-wrap gap-2">
                  {TIMELINE_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, timeline: t }))}
                      className={[
                        "rounded-full border px-4 py-2.5 sm:py-1.5 text-sm font-medium transition-all",
                        form.timeline === t
                          ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                          : "border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)]/50",
                      ].join(" ")}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[var(--ink)] block mb-3">Features needed</label>
                <div className="flex flex-wrap gap-2">
                  {SCOPE_FEATURES.map((feat) => (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => toggleFeature(feat)}
                      className={[
                        "rounded-full border px-4 py-2.5 sm:py-1.5 text-sm font-medium transition-all",
                        form.features.includes(feat)
                          ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                          : "border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)]/50",
                      ].join(" ")}
                    >
                      {feat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[var(--ink)] block mb-1">
                  Preferred brand colors <span className="text-[var(--ink-faint)] font-normal">(pick up to 3)</span>
                </label>
                <p className="text-xs text-[var(--ink-faint)] mb-3">We&apos;ll design your first mockup around these.</p>
                <div className="flex flex-wrap gap-3">
                  {BRAND_COLOR_SWATCHES.map((c) => {
                    const on = form.colors.includes(c.hex);
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => toggleColor(c.hex)}
                        title={c.name}
                        aria-label={c.name}
                        aria-pressed={on}
                        disabled={!on && form.colors.length >= 3}
                        className={[
                          "relative flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all disabled:opacity-25",
                          on ? "border-[var(--ink)] scale-110" : "border-transparent hover:scale-105",
                        ].join(" ")}
                      >
                        <span className="h-8 w-8 rounded-full" style={{ backgroundColor: c.hex }} />
                        {on && (
                          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand)]">
                            <IconCheck size={10} className="text-[var(--page)]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 3 — Contact */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                Almost done — who are we talking to?
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name *"
                  className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors"
                />
                <input
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  type="email"
                  placeholder="Email *"
                  className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors"
                />
                <input
                  value={form.whatsapp}
                  onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                  placeholder="WhatsApp number *"
                  className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors"
                />
                <input
                  value={form.company}
                  onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  placeholder="Company / project name"
                  className="rounded-lg border border-[var(--border)] bg-transparent px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors"
                />
              </div>
              <select
                value={form.source}
                aria-label="How did you hear about us?"
                title="How did you hear about us?"
                onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none transition-colors"
              >
                <option value="">How did you hear about us?</option>
                {REFERRAL_SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <div>
                <label className="text-sm font-semibold text-[var(--ink)] block mb-3">Preferred contact</label>
                <div className="flex gap-2">
                  {CONTACT_METHODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, contactMethod: m }))}
                      className={[
                        "rounded-full border px-4 py-2.5 sm:py-1.5 text-sm font-medium capitalize transition-all",
                        form.contactMethod === m
                          ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]"
                          : "border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)]/50",
                      ].join(" ")}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </StepWizard>

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="h-10 rounded-full border border-[var(--border)] px-5 text-sm font-semibold text-[var(--ink)] disabled:opacity-30 hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all"
          >
            Back
          </button>
          {step < WIZARD_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="h-10 rounded-full bg-[var(--brand)] px-6 text-sm font-semibold text-[var(--page)] hover:opacity-90 transition-opacity active:scale-95"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !form.name || !form.email || !form.whatsapp}
              className="h-10 rounded-full bg-[var(--brand)] px-6 text-sm font-semibold text-[var(--page)] hover:opacity-90 transition-opacity active:scale-95 disabled:opacity-40"
            >
              {submitting ? "Submitting..." : "Submit Quote"}
            </button>
          )}
        </div>
      </div>

      {toast && (
        <ToastContainer>
          <ToastNotification
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        </ToastContainer>
      )}
    </>
  );
}
