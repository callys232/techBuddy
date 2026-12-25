/**
 * Shareable tool results. A result link carries the visitor's answers (not
 * the result) in `?r=`, base64url-encoded JSON. Anyone opening the link sees
 * the result recomputed from those answers, and the server can recompute the
 * headline for the link-preview image — so a shared preview can't be faked
 * with arbitrary text.
 */

const MAX_LEN = 3000;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  const b64 = typeof btoa === "function" ? btoa(bin) : Buffer.from(bin, "binary").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeAnswers(answers: unknown): string {
  return toBase64Url(JSON.stringify(answers));
}

/** Returns the decoded object, or null for anything missing or malformed. */
export function decodeAnswers<T = Record<string, unknown>>(raw: string | string[] | undefined | null): T | null {
  const s = Array.isArray(raw) ? raw[0] : raw;
  if (!s || s.length > MAX_LEN || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(s));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as T) : null;
  } catch {
    return null;
  }
}

export function resultPath(slug: string, answers: unknown): string {
  return `/tools/${slug}?r=${encodeAnswers(answers)}`;
}

/** Keeps only string values whose keys and values are short — answers are ids. */
export function sanitizeStringMap(obj: unknown, allowedKeys?: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  if (!obj || typeof obj !== "object") return out;
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (allowedKeys && !allowedKeys.includes(k)) continue;
    if (typeof v === "string" && k.length <= 60 && v.length <= 120) out[k] = v;
  }
  return out;
}

/** A quote link that carries a tool's result into the quote form. */
export function quoteHref(opts: { from: string; note: string; budget?: number; features?: string[] }): string {
  const p = new URLSearchParams({ from: opts.from, note: opts.note.slice(0, 280) });
  if (opts.budget && Number.isFinite(opts.budget)) p.set("budget", String(Math.round(opts.budget)));
  if (opts.features?.length) p.set("features", opts.features.join(","));
  return `/quote?${p.toString()}`;
}
