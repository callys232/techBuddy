/** Escapes a value for safe interpolation into an HTML email body. Every
 *  user-supplied string that lands in a Resend `html:` template must pass
 *  through this — otherwise anyone can inject links/markup into mail sent
 *  from our domain (phishing that inherits our sender reputation). */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Recursively escapes every string inside an object/array. Numbers and
 *  booleans pass through untouched so arithmetic on them still works. */
export function escapeDeep<T>(value: T): T {
  if (typeof value === "string") return escapeHtml(value) as T;
  if (Array.isArray(value)) return value.map(escapeDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, escapeDeep(v)]),
    ) as T;
  }
  return value;
}

/** Only http(s) URLs may become an href — blocks javascript: and data: links. */
export function safeHref(url: unknown): string | null {
  try {
    const u = new URL(String(url));
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
