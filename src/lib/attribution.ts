/**
 * First-touch attribution: where did this visitor originally come from?
 *
 * Captured once, on the first page view that carries UTM params or an
 * external referrer, and kept in localStorage so a visitor who lands from a
 * Reddit post, browses for three days, then submits a quote is still credited
 * to that post. Attached to quote + tool-lead submissions server-side.
 *
 * Link convention for Reddit posts (see docs/reddit-playbook.md):
 *   https://techbuddy.ng/tools/x?utm_source=reddit&utm_medium=post&utm_campaign=<subreddit>&utm_content=<post-slug>
 */

const KEY = "tb_attribution";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number], string>> & {
  referrer?: string;
  landing?: string;
  firstSeen?: string;
};

/** Call on every client-side page view; only the first meaningful touch is stored. */
export function recordAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(KEY)) return;

    const params = new URLSearchParams(window.location.search);
    const data: Attribution = {};
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) data[k] = v.slice(0, 100);
    }

    let referrerHost = "";
    try {
      referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
    } catch {
      /* malformed referrer */
    }
    const external = referrerHost && referrerHost !== window.location.hostname;
    if (external) data.referrer = referrerHost;

    // Reddit strips UTMs from some clients and app in-browser views, but the
    // referrer usually survives — infer the source so those visits still count.
    if (!data.utm_source && /(^|\.)reddit\.com$|^out\.reddit\.com$/.test(referrerHost)) {
      data.utm_source = "reddit";
    }

    if (!Object.keys(data).length) return; // direct visit — wait for a real touch
    data.landing = window.location.pathname;
    data.firstSeen = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage disabled — attribution is best-effort */
  }
}

export function getAttribution(): Attribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

/** Short human-readable form for the quote `source` column, e.g. "reddit/post/r-startups". */
export function attributionLabel(a: Attribution | null): string | null {
  if (!a) return null;
  const parts = [a.utm_source ?? a.referrer, a.utm_medium, a.utm_campaign].filter(Boolean);
  return parts.length ? parts.join("/") : null;
}
