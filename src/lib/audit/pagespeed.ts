/**
 * Google PageSpeed Insights: Lighthouse lab scores plus, where Google has
 * enough traffic data, what real Chrome users experience (Core Web Vitals).
 *
 * Works without a key on a small shared quota that is often used up, so set
 * PAGESPEED_API_KEY (free, Google Cloud console → enable "PageSpeed Insights
 * API" → create an API key) for reliable results.
 */

export type Strategy = "mobile" | "desktop";
export type Rating = "good" | "average" | "poor";

export interface FieldMetric {
  /** Display value, e.g. "2.4 s", "180 ms", "0.05". */
  value: string;
  rating: Rating;
}

export interface SpeedResult {
  strategy: Strategy;
  /** Lighthouse performance score, 0–100. */
  score: number | null;
  /** Lab measurements from Google's test run. */
  lab: { label: string; value: string }[];
  /** Real-user data (last 28 days). Null for sites without enough visitors. */
  field: { overall: Rating; lcp?: FieldMetric; inp?: FieldMetric; cls?: FieldMetric; fromWholeSite: boolean } | null;
  /** The biggest things slowing the page down, in plain words. */
  opportunities: { title: string; savings: string }[];
}

export class PageSpeedError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const RATING: Record<string, Rating> = { FAST: "good", AVERAGE: "average", SLOW: "poor" };

const LAB_AUDITS: { id: string; label: string }[] = [
  { id: "first-contentful-paint", label: "First content shows" },
  { id: "largest-contentful-paint", label: "Main content shows" },
  { id: "total-blocking-time", label: "Time frozen by scripts" },
  { id: "cumulative-layout-shift", label: "Layout jumping" },
  { id: "speed-index", label: "Speed index" },
];

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});

function fieldMetric(metrics: Json, key: string, format: (p: number) => string): FieldMetric | undefined {
  const m = obj(metrics[key]);
  if (typeof m.percentile !== "number" || typeof m.category !== "string" || !RATING[m.category]) return undefined;
  return { value: format(m.percentile), rating: RATING[m.category] };
}

/** Turns the raw API response into the small shape the UI needs. Exported for tests. */
export function parsePageSpeed(json: unknown, strategy: Strategy): SpeedResult {
  const root = obj(json);
  const lh = obj(root.lighthouseResult);
  const audits = obj(lh.audits);
  const perf = obj(obj(lh.categories).performance);

  const lab = LAB_AUDITS.flatMap(({ id, label }) => {
    const a = obj(audits[id]);
    return typeof a.displayValue === "string" ? [{ label, value: a.displayValue.replace(/\u00a0/g, " ") }] : [];
  });

  const opportunities = Object.values(audits)
    .map(obj)
    .filter((a) => obj(a.details).type === "opportunity" && typeof a.score === "number" && a.score < 0.9)
    .map((a) => ({ title: String(a.title ?? ""), ms: Number(obj(a.details).overallSavingsMs ?? 0) }))
    .filter((a) => a.title && a.ms >= 100)
    .sort((a, b) => b.ms - a.ms)
    .slice(0, 4)
    .map((a) => ({ title: a.title, savings: a.ms >= 1000 ? `~${(a.ms / 1000).toFixed(1)} s` : `~${Math.round(a.ms / 10) * 10} ms` }));

  // Prefer this page's own real-user data; fall back to the whole site's.
  const pageExp = obj(root.loadingExperience);
  const originExp = obj(root.originLoadingExperience);
  const usePage = Object.keys(obj(pageExp.metrics)).length > 0 && !pageExp.origin_fallback;
  const exp = usePage ? pageExp : originExp;
  const metrics = obj(exp.metrics);
  const overall = typeof exp.overall_category === "string" ? RATING[exp.overall_category] : undefined;

  const field = overall
    ? {
        overall,
        lcp: fieldMetric(metrics, "LARGEST_CONTENTFUL_PAINT_MS", (p) => `${(p / 1000).toFixed(1)} s`),
        inp: fieldMetric(metrics, "INTERACTION_TO_NEXT_PAINT", (p) => `${Math.round(p)} ms`),
        cls: fieldMetric(metrics, "CUMULATIVE_LAYOUT_SHIFT_SCORE", (p) => (p / 100).toFixed(2)),
        fromWholeSite: !usePage,
      }
    : null;

  return {
    strategy,
    score: typeof perf.score === "number" ? Math.round(perf.score * 100) : null,
    lab,
    field,
    opportunities,
  };
}

export async function runPageSpeed(url: string, strategy: Strategy): Promise<SpeedResult> {
  const params = new URLSearchParams({ url, strategy, category: "performance" });
  const key = process.env.PAGESPEED_API_KEY;
  if (key) params.set("key", key);

  const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {
    signal: AbortSignal.timeout(55_000),
    cache: "no-store",
  });
  if (res.status === 429) throw new PageSpeedError("Google's speed test is busy right now. Try again in a few minutes.", 429);
  if (!res.ok) {
    const body = obj(await res.json().catch(() => ({})));
    const msg = String(obj(body.error).message ?? "");
    if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|NO_FCP/i.test(msg)) {
      throw new PageSpeedError("Google couldn't load this page to test it.", 422);
    }
    throw new PageSpeedError("Google's speed test didn't respond. Try again shortly.", 502);
  }
  return parsePageSpeed(await res.json(), strategy);
}
