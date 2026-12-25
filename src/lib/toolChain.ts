import { PROJECT_TYPES, FEATURE_ADDONS, TIMELINE_MULTIPLIERS } from "@/mock/tools";

/**
 * Carries answers from one planning tool into the next, so nobody has to
 * re-enter what they already told us. Each helper returns a query string the
 * receiving tool reads as its starting state.
 */

/** MVP Scope answers → Cost Estimator (?type=&features=). */
export function mvpToCostParams(a: Record<string, string>): string {
  const type =
    a.platform === "mobile" || a.platform === "both" ? "mobile"
    : a.revenue === "subscription" || a.revenue === "freemium" ? "saas"
    : "webapp";
  const features = new Set<string>(["auth"]);
  if (a.payments === "yes" || ["subscription", "commission", "one-time"].includes(a.revenue)) features.add("payments");
  if (a["users-interact"] === "team" || a["users-interact"] === "marketplace") features.add("admin");
  if (a.platform === "whatsapp") features.add("whatsapp");
  return new URLSearchParams({ type, features: [...features].join(","), from: "mvp-scope" }).toString();
}

/** Cost Estimator selection → Timeline Estimator (?type=&features=). */
export function costToTimelineParams(type: string, features: string[]): string {
  return new URLSearchParams({ type, features: features.join(","), from: "cost-estimator" }).toString();
}

export interface CostSelection {
  type?: string;
  features?: string[];
  timeline?: string;
}

/** Keeps only ids the estimator knows. Safe for server and client. */
export function cleanCostSelection(raw: unknown): CostSelection {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  const list = typeof r.features === "string" ? r.features.split(",") : Array.isArray(r.features) ? r.features : [];
  return {
    type: typeof r.type === "string" && PROJECT_TYPES.some((p) => p.id === r.type) ? r.type : undefined,
    features: list.filter((f): f is string => typeof f === "string" && FEATURE_ADDONS.some((a) => a.id === f)),
    timeline: typeof r.timeline === "string" && TIMELINE_MULTIPLIERS.some((t) => t.id === r.timeline) ? r.timeline : undefined,
  };
}

