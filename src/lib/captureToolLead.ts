import { getAttribution } from "@/lib/attribution";

/** Fire-and-forget tool lead capture. Never throws, never blocks navigation. */
export type ToolSlug =
               "cost-estimator" | "timeline-estimator" | "stack-picker" | "free-audit" | "ndpr-checker" | "mvp-scope" | "build-vs-buy" | "pmf-score"
             | "qr-code-generator" | "invoice-generator" | "name-generator" | "cover-letter-generator" | "business-plan-generator" | "premium-audit" | "whatsapp-bot-builder"
             | "fintech-fees-calculator" | "downtime-cost-calculator" | "repo-health-scan" | "hire-rate-calculator"
             | "paye-calculator" | "small-business-tax-check" | "profit-margin-calculator";

export interface ToolLeadData {
  tool:        ToolSlug;
  source:      "email-capture" | "quote-click" | "whatsapp-click";
  email?:      string;
  selections:  Record<string, unknown>;
  result:      Record<string, unknown>;
  /** Newsletter opt-in. Only true when the visitor ticked the box. */
  subscribe?:  boolean;
}

export function captureToolLead(data: ToolLeadData) {
  fetch("/api/tool-leads", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ ...data, attribution: getAttribution() }),
  }).catch(() => null); /* silent — user action must never wait on this */
}

/** Like captureToolLead, but waits for the answer, for actions the visitor is
 *  watching ("Email me a copy", "Send to the team"). `delivered` means the
 *  lead reached the team; `emailed` means the visitor's own copy was sent. */
export async function submitToolLead(data: ToolLeadData): Promise<{ delivered: boolean; emailed: boolean }> {
  try {
    const res = await fetch("/api/tool-leads", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ ...data, attribution: getAttribution() }),
    });
    const json = await res.json().catch(() => ({}));
    return { delivered: res.ok && json.ok === true, emailed: json.emailed === true };
  } catch {
    return { delivered: false, emailed: false };
  }
}
