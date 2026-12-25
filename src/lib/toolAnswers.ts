/**
 * Server-safe helpers for shared tool results: validate the answers carried
 * in a share link, and build the headline shown in its link preview. Kept out
 * of the "use client" components so server pages and the OG route can call it.
 */
import { PMF_QUESTIONS, scorePMF } from "@/mock/pmf-score";
import { BVB_CATEGORIES, BVB_QUESTIONS, computeBvB } from "@/mock/build-vs-buy";
import { STACK_QUESTIONS, pickStack } from "@/mock/stack-picker";
import { MVP_QUESTIONS, generateMVPScope } from "@/mock/mvp-scope";
import { NDPR_QUESTIONS, scoreNDPR, type NDPRAnswer } from "@/mock/ndpr";
import { cleanTimelineSelections, computeTimeline } from "@/mock/timeline";
import { cleanCostSelection } from "@/lib/toolChain";
import { PROJECT_TYPES, FEATURE_ADDONS, TIMELINE_MULTIPLIERS } from "@/mock/tools";
import { checkCompany, computePaye, fmtNaira, fmtPct, marginFromPrice, priceForMargin } from "@/lib/tax/nigeria";
import { cleanCompanyAnswers, cleanMarginAnswers, cleanPayeAnswers } from "@/lib/tax/answers";

type Answers = Record<string, string>;
type Raw = Record<string, unknown> | null | undefined;

const fmtNgn = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

function cleanByOptions(raw: Raw, questions: readonly { id: string; options?: readonly { id: string }[] }[]): Answers | null {
  if (!raw) return null;
  const out: Answers = {};
  for (const q of questions) {
    const v = raw[q.id];
    if (typeof v !== "string" || !q.options?.some((o) => o.id === v)) return null;
    out[q.id] = v;
  }
  return out;
}

export function cleanPMFAnswers(raw: Raw): Answers | null {
  return cleanByOptions(raw, PMF_QUESTIONS);
}

export function cleanBvBAnswers(raw: Raw): Answers | null {
  if (!raw) return null;
  const out: Answers = {};
  for (const q of BVB_QUESTIONS) {
    const v = raw[q.id];
    if (typeof v !== "string") return null;
    const ok = q.type === "category-grid" ? BVB_CATEGORIES.some((c) => c.id === v) : q.options?.some((o) => o.id === v);
    if (!ok) return null;
    out[q.id] = v;
  }
  return out;
}

export function cleanStackAnswers(raw: Raw): Answers | null {
  return cleanByOptions(raw, STACK_QUESTIONS);
}

export interface Headline {
  title: string;
  subtitle: string;
}

/** Headline for a shared result's preview card, recomputed from answers. */
export function resultHeadline(slug: string, raw: Raw): Headline | null {
  switch (slug) {
    case "pmf-score": {
      const a = cleanPMFAnswers(raw);
      if (!a) return null;
      const r = scorePMF(a);
      return { title: `PMF score: ${r.score}/100`, subtitle: `${r.gradeLabel}. What's yours? 10 questions, about 4 minutes.` };
    }
    case "build-vs-buy": {
      const a = cleanBvBAnswers(raw);
      const cat = a ? BVB_CATEGORIES.find((c) => c.id === a.category) : null;
      if (!a || !cat) return null;
      const r = computeBvB(a, cat);
      const verdict = r.verdict === "build" ? "Build it custom" : r.verdict === "buy" ? `Buy: ${r.cheapestSaaS.name}` : "Lean toward buying";
      return { title: `${cat.label}: ${verdict}`, subtitle: `${r.years}-year cost: build ${fmtNgn(r.totalBuildCost)} vs buy ${fmtNgn(r.totalSaaSCost)}.` };
    }
    case "stack-picker": {
      const a = cleanStackAnswers(raw);
      if (!a) return null;
      const r = pickStack(a);
      return { title: `Recommended stack: ${r.name}`, subtitle: r.tagline };
    }
    case "mvp-scope":
      return mvpHeadline(raw);
    case "ndpr-checker": {
      const a = cleanNDPRAnswers(raw);
      if (!a) return null;
      const r = scoreNDPR(a);
      return { title: `Data protection (NDPA): ${r.score}/100`, subtitle: `${r.gradeLabel}. Check your product in 16 questions.` };
    }
    case "timeline-estimator": {
      const sel = cleanTimelineSelections(raw);
      const r = sel ? computeTimeline(sel) : null;
      if (!r) return null;
      return { title: `Build timeline: ${r.totalMin}–${r.totalMax} weeks`, subtitle: "Phase by phase, with three possible launch dates. Plan yours in 5 questions." };
    }
    case "cost-estimator": {
      const c = cleanCostSelection(raw);
      if (!c.type) return null;
      const base = PROJECT_TYPES.find((p) => p.id === c.type)!;
      const add = FEATURE_ADDONS.filter((f) => c.features?.includes(f.id)).reduce((s, f) => s + f.cost, 0);
      const mult = TIMELINE_MULTIPLIERS.find((t) => t.id === (c.timeline ?? "short"))?.mult ?? 1;
      const mid = (base.base + add) * mult;
      return { title: `${base.label}: ${fmtNgn(mid * 0.85)} – ${fmtNgn(mid * 1.2)}`, subtitle: `${c.features?.length ?? 0} features. Estimate your own build in 2 minutes.` };
    }
    case "paye-calculator": {
      const a = cleanPayeAnswers(raw);
      if (!a) return null;
      const r = computePaye(a);
      if (r.annualGross <= 0) return null;
      return { title: `Take-home pay: ${fmtNaira(r.monthlyNet)} a month`, subtitle: `PAYE of ${fmtNaira(r.monthlyTax)} under Nigeria's 2026 tax bands. Work out yours.` };
    }
    case "small-business-tax-check": {
      const a = cleanCompanyAnswers(raw);
      if (!a) return null;
      const v = checkCompany(a).verdict;
      return { title: v === "not-small" ? "Not a small company: 30% tax applies" : "Small company: 0% company income tax", subtitle: "Check your business under the Nigeria Tax Act 2025." };
    }
    case "profit-margin-calculator": {
      const a = cleanMarginAnswers(raw);
      if (!a) return null;
      const r = a.mode === "price" ? marginFromPrice(a.cost, a.price) : priceForMargin(a.cost, a.target / 100);
      if (r.price <= 0) return null;
      return { title: `Profit margin: ${fmtPct(r.margin)}`, subtitle: `Selling at ${fmtNaira(r.price)} with a ${fmtPct(r.markup)} markup. Check your prices.` };
    }
    default:
      return null;
  }
}

/* ── MVP Scope ─────────────────────────────────────────────────────────── */

export function cleanMVPAnswers(raw: Raw): Record<string, string | string[]> | null {
  if (!raw) return null;
  const out: Record<string, string | string[]> = {};
  for (const q of MVP_QUESTIONS) {
    const v = raw[q.id];
    if (q.type === "text") {
      if (typeof v !== "string" || !v.trim()) return null;
      out[q.id] = v.slice(0, q.maxLength ?? 160);
    } else if (q.type === "multiselect") {
      if (!Array.isArray(v)) return null;
      const ids = v.filter((x): x is string => typeof x === "string" && !!q.options?.some((o) => o.id === x));
      out[q.id] = ids;
    } else {
      if (typeof v !== "string" || !q.options?.some((o) => o.id === v)) return null;
      out[q.id] = v;
    }
  }
  return out;
}

export function mvpHeadline(raw: Raw): Headline | null {
  const a = cleanMVPAnswers(raw);
  if (!a) return null;
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(a)) flat[k] = Array.isArray(v) ? v.join(", ") : v;
  const r = generateMVPScope(flat);
  // Free-text answers are deliberately left out of the preview image.
  return { title: `MVP plan: ${r.phase1.length} launch features`, subtitle: `About ${r.weekRange} weeks to a first version. Scope yours in 8 questions.` };
}

/* ── NDPR ──────────────────────────────────────────────────────────────── */
export function cleanNDPRAnswers(raw: Raw): Record<string, NDPRAnswer> | null {
  if (!raw) return null;
  const out: Record<string, NDPRAnswer> = {};
  for (const q of NDPR_QUESTIONS) {
    const v = raw[q.id];
    if (v !== "yes" && v !== "partial" && v !== "no") return null;
    out[q.id] = v;
  }
  return out;
}
