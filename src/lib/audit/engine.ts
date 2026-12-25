import dns from "node:dns/promises";
import net from "node:net";
import tls from "node:tls";

/** How much a failed check matters. Drives the score weighting and the
 *  "Fix first / Worth fixing" grouping in the UI. */
export type Severity = "critical" | "important" | "minor";

export interface AuditFinding {
  category: "security" | "seo" | "performance" | "best-practices";
  label: string;
  passed: boolean;
  detail: string;
  severity: Severity;
  /** Plain-English next step, shown when the check fails. */
  fix: string;
}

/** A quick look at one inner page (Premium multi-page audit). */
export interface PageCheck {
  url: string;
  status: number;
  title: string | null;
  issues: string[];
}

export interface AuditReport {
  /** What the visitor entered. */
  url: string;
  /** Where the site ended up after redirects. */
  finalUrl: string;
  score: number;
  grade: string;
  latencyMs: number;
  findings: AuditFinding[];
  /** Only on the Premium audit. */
  pages?: PageCheck[];
  checkedAt: string;
}

const WEIGHT: Record<Severity, number> = { critical: 5, important: 3, minor: 1 };
const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, important: 1, minor: 2 };

const SECURITY_HEADERS: { header: string; label: string; detail: string; severity: Severity; fix: string }[] = [
  { header: "strict-transport-security", label: "HSTS enabled", severity: "important",
    detail: "Tells browsers to always use HTTPS for this domain.",
    fix: "Add a Strict-Transport-Security header (most hosts and Cloudflare have a one-click setting)." },
  { header: "content-security-policy", label: "Content-Security-Policy set", severity: "minor",
    detail: "Limits which scripts can run, which blunts many injection attacks.",
    fix: "Add a Content-Security-Policy header. Start in report-only mode so nothing breaks." },
  { header: "x-frame-options", label: "Protected from clickjacking", severity: "minor",
    detail: "Stops other sites from showing your pages inside a hidden frame.",
    fix: "Add X-Frame-Options: SAMEORIGIN (or a CSP frame-ancestors rule)." },
  { header: "x-content-type-options", label: "X-Content-Type-Options set", severity: "minor",
    detail: "Stops browsers from guessing file types, which attackers can abuse.",
    fix: "Add X-Content-Type-Options: nosniff." },
  { header: "referrer-policy", label: "Referrer-Policy set", severity: "minor",
    detail: "Controls how much of your page addresses leak to other sites.",
    fix: "Add Referrer-Policy: strict-origin-when-cross-origin." },
];

function grade(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 65) return "C";
  if (score >= 50) return "D";
  return "F";
}

function extractMeta(html: string, name: string): string | null {
  const a = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']*)["']`, "i");
  const b = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${name}["']`, "i");
  return html.match(a)?.[1] ?? html.match(b)?.[1] ?? null;
}

/** Blocks the classic SSRF trick of pointing a "audit my site" tool at an
 *  internal address (localhost, cloud metadata endpoints, RFC1918 ranges). */
function isPrivateIp(address: string, family: number): boolean {
  if (family === 4) {
    const [a, b] = address.split(".").map(Number);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local + cloud metadata (169.254.169.254)
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // carrier-grade NAT
    if (a === 0) return true;
    return false;
  }
  const lower = address.toLowerCase();
  if (lower === "::1" || lower === "::") return true; // loopback / unspecified
  if (lower.startsWith("fe80:")) return true; // link-local
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // unique local (fc00::/7)
  if (lower.startsWith("::ffff:")) return isPrivateIp(lower.slice(7), 4); // IPv4-mapped
  return false;
}

export async function assertPublicHost(urlString: string): Promise<void> {
  const url = new URL(urlString);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http/https URLs can be audited");
  }
  if (url.username || url.password) throw new Error("URLs with logins in them can't be audited");
  if (url.port && url.port !== "80" && url.port !== "443") throw new Error("Only standard web ports (80/443) can be audited");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) {
    if (isPrivateIp(host, net.isIP(host))) {
      throw new Error("This URL points at a private/internal address and can't be audited");
    }
    return;
  }
  const addresses = await dns.lookup(host, { all: true });
  if (addresses.length === 0) throw new Error("Could not resolve this hostname");
  for (const { address, family } of addresses) {
    if (isPrivateIp(address, family)) {
      throw new Error("This URL resolves to a private/internal address and can't be audited");
    }
  }
}

/** Adds https:// when the visitor typed a bare domain, and checks the shape.
 *  Returns null when it can't be a public web address. */
export function normalizeAuditUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let v = raw.trim();
  if (!v || v.length > 2048) return null;
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    if (!u.hostname.includes(".") && !net.isIP(u.hostname.replace(/^\[|\]$/g, ""))) return null;
    return u.toString();
  } catch {
    return null;
  }
}

const MAX_REDIRECTS = 5;
/* A normal Chrome user agent, as PageSpeed and other checkers use: many sites
   (and their bot protection) refuse anything that names itself a crawler, so
   an honest bot name would fail the very sites people want checked. */
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** An audit that couldn't run, with a message fit to show the visitor. */
export class AuditError extends Error {}

/** Statuses that mean "bot protection said no", not "this is broken". */
const BLOCKED = new Set([401, 403, 406, 429, 503, 999]);
const BROKEN = new Set([404, 410, 500, 502, 504]);

const TLS_CODES = new Set([
  "CERT_HAS_EXPIRED", "DEPTH_ZERO_SELF_SIGNED_CERT", "SELF_SIGNED_CERT_IN_CHAIN", "ERR_TLS_CERT_ALTNAME_INVALID",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "CERT_NOT_YET_VALID", "CERT_UNTRUSTED",
]);

/** Turns low-level fetch failures into something a site owner understands. */
function explainFetchError(err: unknown, host: string): AuditError {
  if (err instanceof AuditError) return err;
  const e = err as { name?: string; message?: string; code?: string; cause?: { code?: string } };
  const code = e?.cause?.code ?? e?.code ?? "";
  if (TLS_CODES.has(code)) {
    return new AuditError(
      code === "CERT_HAS_EXPIRED"
        ? `${host}'s SSL certificate has expired, so visitors get a full-page security warning. Renew it with your host first; that's the most urgent fix.`
        : `${host}'s SSL certificate isn't trusted by browsers (${code}), so visitors get a security warning. Fix the certificate with your host first.`,
    );
  }
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return new AuditError(`We couldn't find a website at ${host}. Check the spelling.`);
  if (code === "ECONNREFUSED") return new AuditError(`${host} refused the connection. The site may be down.`);
  if (code === "ECONNRESET") return new AuditError(`${host} dropped the connection. The site may be down, or its SSL setup may be broken.`);
  if (e?.name === "TimeoutError" || e?.name === "AbortError") return new AuditError(`${host} took more than 10 seconds to respond. That's slow enough to lose most visitors.`);
  if (e?.message && /private\/internal|http\/https|logins|standard web ports|resolve/i.test(e.message)) return new AuditError(e.message);
  return new AuditError(`We couldn't open ${host}. Check the address and that the site is up.`);
}

/** Manually follows redirects (rather than `redirect: "follow"`) so every hop
 *  — not just the original URL — gets the private-address check. Otherwise a
 *  public URL that 302s to an internal address would sail through. */
async function fetchWithGuardedRedirects(startUrl: string, init: RequestInit): Promise<{ res: Response; finalUrl: string }> {
  let url = startUrl;
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    await assertPublicHost(url);
    const res = await fetch(url, { ...init, redirect: "manual", headers: { "user-agent": UA, ...(init.headers ?? {}) } });
    if (res.status >= 300 && res.status < 400 && res.headers.has("location")) {
      url = new URL(res.headers.get("location")!, url).toString();
      continue;
    }
    return { res, finalUrl: url };
  }
  throw new Error("Too many redirects");
}

/** Status of a URL without downloading the body where possible. */
async function probe(url: string, timeoutMs = 5000): Promise<{ status: number; bytes: number | null } | null> {
  try {
    let { res } = await fetchWithGuardedRedirects(url, { method: "HEAD", signal: AbortSignal.timeout(timeoutMs) });
    // Plenty of servers answer HEAD wrongly; confirm any error with a real GET.
    if (res.status >= 400) {
      ({ res } = await fetchWithGuardedRedirects(url, { method: "GET", signal: AbortSignal.timeout(timeoutMs) }));
      res.body?.cancel().catch(() => null);
    }
    const len = res.headers.get("content-length");
    return { status: res.status, bytes: len ? Number(len) : null };
  } catch {
    return null;
  }
}

/** Days until the TLS certificate expires, and whether browsers trust it. */
function checkCertificate(hostname: string): Promise<{ trusted: boolean; daysLeft: number; error?: string } | null> {
  return new Promise((resolve) => {
    const socket = tls.connect({ host: hostname, port: 443, servername: hostname, rejectUnauthorized: false, timeout: 5000 }, () => {
      const cert = socket.getPeerCertificate();
      const trusted = socket.authorized;
      const error = socket.authorizationError ? String(socket.authorizationError) : undefined;
      socket.end();
      if (!cert?.valid_to) return resolve(null);
      const daysLeft = Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / 86_400_000);
      resolve({ trusted, daysLeft, error });
    });
    socket.on("error", () => resolve(null));
    socket.on("timeout", () => { socket.destroy(); resolve(null); });
  });
}

function extractLinks(html: string, base: string): string[] {
  const origin = new URL(base).origin;
  const out = new Set<string>();
  for (const m of html.matchAll(/<a\b[^>]*\bhref=["']([^"'#][^"']*)["']/gi)) {
    const href = m[1].trim();
    if (/^(mailto:|tel:|javascript:|data:|sms:|whatsapp:)/i.test(href)) continue;
    try {
      const u = new URL(href, base);
      if (u.origin !== origin) continue;
      u.hash = "";
      out.add(u.toString());
    } catch { /* skip malformed */ }
  }
  return [...out];
}

function extractImages(html: string, base: string): string[] {
  const out = new Set<string>();
  for (const m of html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    if (m[1].startsWith("data:")) continue;
    try { out.add(new URL(m[1], base).toString()); } catch { /* skip */ }
  }
  return [...out];
}

const fileName = (u: string) => {
  const p = new URL(u).pathname.split("/").filter(Boolean).pop() ?? u;
  return p.length > 40 ? `${p.slice(0, 37)}…` : p;
};

const SKIP_PATH = /(log-?in|sign-?in|sign-?up|register|logout|account|cart|checkout|basket|confirm|auth|callback|password|admin|wp-|feed|\.(?:pdf|jpe?g|png|zip|xml)$)/i;

/** Main-navigation pages first: short paths, no login/cart/feed pages. */
function pickPages(links: string[], home: URL, n: number): string[] {
  return links
    .map((u) => new URL(u))
    .filter((u) => u.pathname !== home.pathname && u.pathname !== "/" && !SKIP_PATH.test(u.pathname) && !u.search)
    .sort((a, b) => a.pathname.split("/").length - b.pathname.split("/").length || a.pathname.length - b.pathname.length)
    .slice(0, n)
    .map((u) => u.toString());
}

/** Page-level SEO/basics for one inner page (Premium). */
async function checkPage(url: string): Promise<PageCheck | null> {
  try {
    const { res, finalUrl } = await fetchWithGuardedRedirects(url, { signal: AbortSignal.timeout(8000) });
    // Redirected off-site (e.g. to a login provider) or refused by bot protection: not a fair test.
    if (new URL(finalUrl).origin !== new URL(url).origin || BLOCKED.has(res.status)) {
      res.body?.cancel().catch(() => null);
      return null;
    }
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("html")) { res.body?.cancel().catch(() => null); return { url: finalUrl, status: res.status, title: null, issues: [] }; }
    const html = await res.text();
    const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() || null;
    const issues: string[] = [];
    if (res.status >= 400) issues.push(`Returns error ${res.status}`);
    if (!title) issues.push("No page title");
    if (!extractMeta(html, "description")) issues.push("No meta description");
    if (!/<h1[\s>]/i.test(html)) issues.push("No main heading (H1)");
    if (!/<meta[^>]+name=["']viewport["']/i.test(html)) issues.push("Not set up for mobile");
    const kb = Buffer.byteLength(html, "utf8") / 1024;
    if (kb > 150) issues.push(`Heavy page (${kb.toFixed(0)}KB of HTML)`);
    return { url: finalUrl, status: res.status, title, issues };
  } catch {
    return null;
  }
}

export async function runAudit(targetUrl: string, opts: { pages?: number } = {}): Promise<AuditReport> {
  const findings: AuditFinding[] = [];
  const add = (f: AuditFinding) => findings.push(f);
  const start = Date.now();

  const host = new URL(targetUrl).hostname;
  let res: Response, finalUrl: string;
  try {
    ({ res, finalUrl } = await fetchWithGuardedRedirects(targetUrl, { signal: AbortSignal.timeout(10000) }));
  } catch (err) {
    throw explainFetchError(err, host);
  }
  const latencyMs = Date.now() - start;
  if (BLOCKED.has(res.status) || res.status === 410) {
    throw new AuditError(`${host} blocks automated checkers (it answered with error ${res.status}), so we can't read it from here. Ask for the free engineer review instead.`);
  }
  if (res.status >= 400) {
    throw new AuditError(`${host} answered with error ${res.status}${res.status === 404 ? " (page not found)" : res.status >= 500 ? " (a server error)" : ""}. Check the address, or that the site is up.`);
  }
  const html = (await res.text()).slice(0, 3_000_000);
  const final = new URL(finalUrl);
  const isHttps = final.protocol === "https:";

  const links = extractLinks(html, finalUrl);
  const images = extractImages(html, finalUrl);

  // Everything that needs another request runs in parallel.
  const [cert, httpRedirect, robots, sitemap, linkProbes, imageProbes, pageResults] = await Promise.all([
    isHttps ? checkCertificate(final.hostname) : Promise.resolve(null),
    isHttps
      ? (async () => {
          try {
            const httpUrl = `http://${final.host}${final.pathname}`;
            await assertPublicHost(httpUrl);
            const r = await fetch(httpUrl, { redirect: "manual", signal: AbortSignal.timeout(5000), headers: { "user-agent": UA } });
            r.body?.cancel().catch(() => null);
            const loc = r.headers.get("location") ?? "";
            return r.status >= 300 && r.status < 400 && /^https:\/\//i.test(new URL(loc, httpUrl).toString());
          } catch {
            return null; // port 80 closed is fine: nothing to redirect
          }
        })()
      : Promise.resolve(false),
    probe(new URL("/robots.txt", finalUrl).toString()),
    probe(new URL("/sitemap.xml", finalUrl).toString()),
    Promise.all(links.slice(0, 20).map(async (u) => ({ u, r: await probe(u) }))),
    Promise.all(images.slice(0, 10).map(async (u) => ({ u, r: await probe(u) }))),
    opts.pages ? Promise.all(pickPages(links, final, opts.pages + 3).map(checkPage)) : Promise.resolve(undefined),
  ]);

  const pages = pageResults ? pageResults.filter((p): p is PageCheck => p !== null).slice(0, opts.pages) : undefined;

  // ── Security ────────────────────────────────────────────────────────────
  add({ category: "security", label: "Served over HTTPS", passed: isHttps, severity: "critical",
    detail: isHttps ? "Traffic to your site is encrypted." : "Your site loads over plain http://, so browsers mark it \"Not secure\".",
    fix: "Install a free SSL certificate (Let's Encrypt, or your host's one-click option) and send all http:// visits to https://." });
  if (isHttps) {
    if (cert) {
      const ok = cert.trusted && cert.daysLeft >= 14;
      add({ category: "security", label: "SSL certificate valid", passed: ok, severity: cert.trusted && cert.daysLeft >= 0 ? "important" : "critical",
        detail: !cert.trusted ? `Browsers don't trust this certificate${cert.error ? ` (${cert.error})` : ""}.`
          : cert.daysLeft < 0 ? "The certificate has expired. Visitors see a full-page warning."
          : `Expires in ${cert.daysLeft} day${cert.daysLeft === 1 ? "" : "s"}.`,
        fix: "Renew the certificate and turn on auto-renewal with your host, so it never lapses." });
    }
    if (httpRedirect !== null) {
      add({ category: "security", label: "http:// sends visitors to https://", passed: httpRedirect, severity: "important",
        detail: httpRedirect ? "Old http:// links land on the secure version." : "Someone typing your address without https:// gets the insecure version.",
        fix: "Add a permanent (301) redirect from http:// to https:// in your host or Cloudflare settings." });
    }
  }
  for (const h of SECURITY_HEADERS) {
    const passed = res.headers.has(h.header) || (h.header === "x-frame-options" && /frame-ancestors/i.test(res.headers.get("content-security-policy") ?? ""));
    add({ category: "security", label: h.label, passed, detail: h.detail, severity: h.severity, fix: h.fix });
  }

  // ── Search & sharing ────────────────────────────────────────────────────
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim();
  const description = extractMeta(html, "description");
  const ogTitle = extractMeta(html, "og:title");
  const ogImage = extractMeta(html, "og:image");
  const canonical = /<link[^>]+rel=["']canonical["']/i.test(html);
  const hasStructuredData = /application\/ld\+json/i.test(html);
  const hasH1 = /<h1[\s>]/i.test(html);
  const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const missingAlt = imgTags.filter((t) => !/\balt=/i.test(t)).length;

  add({ category: "seo", label: "Page title", passed: Boolean(title), severity: "critical",
    detail: title ? `"${title.slice(0, 70)}"` : "No title. Google and browser tabs show your raw address instead.",
    fix: "Give the page a title under 60 characters that says what you do and where, e.g. \"Same-day cakes in Lekki | Bimpe's Bakes\"." });
  add({ category: "seo", label: "Meta description", passed: Boolean(description), severity: "important",
    detail: description ? `${description.length} characters.` : "Missing, so Google writes its own snippet from random page text.",
    fix: "Add a 120–160 character description that sells the click: what you offer and why you." });
  add({ category: "seo", label: "Link preview (WhatsApp, X, LinkedIn)", passed: Boolean(ogTitle && ogImage), severity: "important",
    detail: ogTitle && ogImage ? "Shared links show a title and image." : "Links shared on WhatsApp and social media show up bare, with no image.",
    fix: "Add og:title, og:description and og:image tags (a 1200×630 image works everywhere)." });
  add({ category: "seo", label: "Main heading (H1)", passed: hasH1, severity: "important",
    detail: hasH1 ? "The page has a main heading." : "No H1, so search engines can't tell what the page is mainly about.",
    fix: "Make the page's headline an H1 and put your main service in it." });
  const sitemapBlocked = Boolean(sitemap && BLOCKED.has(sitemap.status));
  const robotsBlocked = Boolean(robots && BLOCKED.has(robots.status));
  if (!sitemapBlocked) add({ category: "seo", label: "sitemap.xml", passed: Boolean(sitemap && sitemap.status < 400), severity: "important",
    detail: sitemap && sitemap.status < 400 ? "Search engines can find all your pages." : "No sitemap, so new pages take longer to appear on Google.",
    fix: "Generate a sitemap (most CMSs and frameworks have a plugin) and submit it in Google Search Console." });
  if (!robotsBlocked) add({ category: "seo", label: "robots.txt", passed: Boolean(robots && robots.status < 400), severity: "minor",
    detail: "Tells search engines what they may crawl.", fix: "Add a simple robots.txt that allows crawling and points to your sitemap." });
  add({ category: "seo", label: "Canonical URL", passed: canonical, severity: "minor",
    detail: "Stops Google treating www/non-www or tracking-link versions as duplicates.", fix: "Add <link rel=\"canonical\"> pointing at the page's main address." });
  add({ category: "seo", label: "Structured data", passed: hasStructuredData, severity: "minor",
    detail: "Lets Google show extras like ratings, opening hours or prices.", fix: "Add LocalBusiness or Organization JSON-LD with your name, address and phone." });
  add({ category: "seo", label: "Images have alt text", passed: missingAlt === 0, severity: "minor",
    detail: missingAlt === 0 ? (imgTags.length ? `All ${imgTags.length} images are described.` : "No images on this page.") : `${missingAlt} of ${imgTags.length} images have no description.`,
    fix: "Add a short alt description to each image. It helps Google Images and screen-reader users." });

  // ── Speed ───────────────────────────────────────────────────────────────
  const sizeKb = Buffer.byteLength(html, "utf8") / 1024;
  const heavy = imageProbes.filter((p) => p.r && p.r.status < 400 && (p.r.bytes ?? 0) > 300 * 1024);
  add({ category: "performance", label: "Server responds quickly", passed: latencyMs < 800, severity: "important",
    detail: `${latencyMs}ms to the first page (measured from our server; under 800ms is fast).`,
    fix: "Turn on page caching or a CDN such as Cloudflare. If it stays slow, the hosting plan may be too small." });
  add({ category: "performance", label: "Compression on", passed: res.headers.has("content-encoding"), severity: "important",
    detail: "gzip or brotli makes pages several times smaller to download.", fix: "Enable gzip/brotli in your host or CDN. It's usually a single switch." });
  if (images.length) {
    add({ category: "performance", label: "Images are a sensible size", passed: heavy.length === 0, severity: "important",
      detail: heavy.length === 0 ? `Checked ${Math.min(images.length, 10)} images; none over 300KB.`
        : `${heavy.length} heavy image${heavy.length > 1 ? "s" : ""}: ${heavy.slice(0, 3).map((h) => `${fileName(h.u)} (${Math.round((h.r!.bytes ?? 0) / 1024)}KB)`).join(", ")}.`,
      fix: "Resize images to the size they're shown at and save them as WebP. Most drop by 70–90%." });
  }
  add({ category: "performance", label: "Page code is lean", passed: sizeKb < 150, severity: "minor",
    detail: `${sizeKb.toFixed(0)}KB of HTML (under 150KB keeps the first screen quick).`, fix: "Remove unused page-builder sections and inline code you don't need." });

  // ── Works for every visitor ─────────────────────────────────────────────
  const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const hasCharset = /<meta[^>]+charset=/i.test(html) || /charset=/i.test(res.headers.get("content-type") ?? "");
  const mixed = isHttps && /\s(?:src|href)=["']http:\/\/(?!www\.w3\.org)[^"']+\.(?:js|css|png|jpe?g|gif|webp|svg|woff2?)/i.test(html);
  // Links bot protection refused can't be judged either way; leave them out.
  const checked = linkProbes.filter((p) => p.r && !BLOCKED.has(p.r.status));
  const broken = checked.filter((p) => BROKEN.has(p.r!.status));
  add({ category: "best-practices", label: "Mobile-friendly setup", passed: hasViewport, severity: "critical",
    detail: hasViewport ? "The page is told to fit phone screens." : "No viewport tag, so phones show a tiny zoomed-out desktop page.",
    fix: "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> to every page." });
  if (checked.length >= Math.min(3, linkProbes.length) && checked.length > 0) {
    add({ category: "best-practices", label: "No broken links", passed: broken.length === 0, severity: "important",
      detail: broken.length === 0 ? `Checked ${checked.length} links on this page; all work.`
        : `${broken.length} of ${checked.length} links are broken: ${broken.slice(0, 3).map((b) => `${new URL(b.u).pathname} (${b.r!.status})`).join(", ")}.`,
      fix: "Fix or remove the broken links, or redirect the old addresses to the right pages." });
  }
  add({ category: "best-practices", label: "No insecure files on a secure page", passed: !mixed, severity: "important",
    detail: mixed ? "Some scripts, styles or images load over http://, which browsers block or warn about." : "Everything loads securely.",
    fix: "Change the http:// file links to https:// (or relative links)." });
  add({ category: "best-practices", label: "Text encoding declared", passed: hasCharset, severity: "minor",
    detail: "Prevents garbled characters like â€™ in some browsers.", fix: "Add <meta charset=\"utf-8\"> at the top of the page." });

  if (pages?.length) {
    const withIssues = pages.filter((p) => p.issues.length);
    add({ category: "seo", label: "Inner pages set up properly", passed: withIssues.length === 0, severity: "important",
      detail: withIssues.length === 0 ? `Checked ${pages.length} more pages; no basic issues.` : `${withIssues.length} of ${pages.length} inner pages have issues (see the page list).`,
      fix: "Give every page its own title, description and H1, and fix any pages that error." });
  }

  const total = findings.reduce((s, f) => s + WEIGHT[f.severity], 0);
  const got = findings.filter((f) => f.passed).reduce((s, f) => s + WEIGHT[f.severity], 0);
  const score = Math.round((got / total) * 100);

  findings.sort((a, b) => Number(a.passed) - Number(b.passed) || SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  return { url: targetUrl, finalUrl, score, grade: grade(score), latencyMs, findings, pages, checkedAt: new Date().toISOString() };
}
