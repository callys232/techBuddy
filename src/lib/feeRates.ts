/**
 * Paystack and Flutterwave Nigeria pricing, read from each provider's own
 * pricing page once a day so the Fintech Fees Calculator never drifts.
 *
 * If a page can't be fetched or its wording changes so the numbers can't be
 * read safely, that provider falls back to the last figures a person checked
 * (VERIFIED below) and the calculator says so. Update VERIFIED whenever the
 * page logs "[feeRates] using verified fallback".
 */

export interface FeeRate {
  id: "paystack" | "flutterwave";
  name: string;
  /** Local (Naira) payments: percentage as a fraction, e.g. 0.015. */
  localRate: number;
  /** Flat ₦ fee added to local payments. */
  localFlatNgn: number;
  /** The flat fee is waived below this amount (0 = never waived). */
  localFlatWaivedUnderNgn: number;
  /** Fee never exceeds this for local payments (null = no cap). */
  localCapNgn: number | null;
  /** International cards. */
  intlRate: number;
  intlFlatNgn: number;
  /** VAT the provider says it adds on top of its fee (0 if not stated). */
  vatOnFee: number;
  /** Plain-language summary shown under the provider's result. */
  summary: string;
  sourceUrl: string;
  /** "live" = read from the provider's page at checkedAt; "verified" = fallback. */
  status: "live" | "verified";
  /** ISO date the figures were read (live) or last checked by a person (verified). */
  checkedAt: string;
}

const PAYSTACK_URL = "https://support.paystack.com/en/articles/2130306";
const FLUTTERWAVE_URL = "https://flutterwave.com/ng/pricing";

/** Last figures checked by hand against the providers' pages. */
export const VERIFIED: Record<FeeRate["id"], FeeRate> = {
  paystack: {
    id: "paystack",
    name: "Paystack",
    localRate: 0.015,
    localFlatNgn: 100,
    localFlatWaivedUnderNgn: 2500,
    localCapNgn: 2000,
    intlRate: 0.039,
    intlFlatNgn: 100,
    vatOnFee: 0,
    summary: "1.5% + ₦100 local (₦100 waived under ₦2,500, capped at ₦2,000). 3.9% + ₦100 international.",
    sourceUrl: PAYSTACK_URL,
    status: "verified",
    checkedAt: "2026-12-25",
  },
  flutterwave: {
    id: "flutterwave",
    name: "Flutterwave",
    localRate: 0.02,
    localFlatNgn: 0,
    localFlatWaivedUnderNgn: 0,
    localCapNgn: null,
    intlRate: 0.048,
    intlFlatNgn: 0,
    vatOnFee: 0.075,
    summary: "2% local (1.4% fee + 0.6% platform fee). 4.8% international. 7.5% VAT is added to fees.",
    sourceUrl: FLUTTERWAVE_URL,
    status: "verified",
    checkedAt: "2026-12-25",
  },
};

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Visible text of an HTML page, whitespace collapsed. */
export function pageText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/\s+/g, " ");
}

const num = (s: string) => Number(s.replace(/,/g, ""));
const pct = (s: string) => num(s) / 100;
/** A rate outside this range means we misread the page. */
const sane = (r: number) => Number.isFinite(r) && r > 0.003 && r < 0.12;

/** Reads Paystack's Nigeria row from its pricing help article. Exported for tests. */
export function parsePaystack(text: string): Omit<FeeRate, "status" | "checkedAt" | "sourceUrl"> | null {
  const row = text.match(/Nigeria \(NGN\)([\s\S]{0,700})/)?.[1];
  if (!row) return null;
  const local = row.match(/([\d.]+)\s*%\s*\+\s*NGN\s*([\d,]+)\s*\(all local/i);
  const cap = row.match(/capped at NGN\s*([\d,]+)/i);
  const waived = row.match(/waived for transactions under NGN\s*([\d,]+)/i);
  const intl = row.match(/([\d.]+)\s*%\s*\+\s*NGN\s*([\d,]+)\s*\(via Mastercard, Visa/i);
  if (!local || !intl) return null;
  const r = {
    localRate: pct(local[1]), localFlatNgn: num(local[2]),
    localCapNgn: cap ? num(cap[1]) : null,
    localFlatWaivedUnderNgn: waived ? num(waived[1]) : 0,
    intlRate: pct(intl[1]), intlFlatNgn: num(intl[2]),
  };
  if (!sane(r.localRate) || !sane(r.intlRate) || r.localFlatNgn > 1000 || r.intlFlatNgn > 1000) return null;
  const n = (v: number) => `₦${v.toLocaleString("en-NG")}`;
  return {
    id: "paystack", name: "Paystack", ...r, vatOnFee: 0,
    summary: `${+(r.localRate * 100).toFixed(2)}% + ${n(r.localFlatNgn)} local${r.localFlatWaivedUnderNgn ? ` (${n(r.localFlatNgn)} waived under ${n(r.localFlatWaivedUnderNgn)}` : " ("}${r.localCapNgn ? `${r.localFlatWaivedUnderNgn ? ", " : ""}capped at ${n(r.localCapNgn)}` : ""}). ${+(r.intlRate * 100).toFixed(2)}% + ${n(r.intlFlatNgn)} international.`.replace(" ()", ""),
  };
}

/** Reads the Nigeria collections section of Flutterwave's pricing page. Exported for tests. */
export function parseFlutterwave(text: string): Omit<FeeRate, "status" | "checkedAt" | "sourceUrl"> | null {
  const block = text.match(/Collections for Nigeria([\s\S]{0,600})/i)?.[1];
  if (!block) return null;
  const local = block.match(/LOCAL TRANSACTIONS[^%]{0,80}?([\d.]+)\s*%\s*per transaction/i);
  const intl = block.match(/INTERNATIONAL TRANSACTIONS[^%]{0,80}?([\d.]+)\s*%\s*per transaction/i);
  const cap = block.match(/capped at (?:NGN|₦)\s*([\d,]+)/i);
  const vat = text.match(/subject to a ([\d.]+)\s*% Value Added Tax/i);
  if (!local || !intl) return null;
  const r = { localRate: pct(local[1]), intlRate: pct(intl[1]) };
  if (!sane(r.localRate) || !sane(r.intlRate)) return null;
  const split = block.match(/([\d.]+)\s*% transaction fee \+ ([\d.]+)\s*% platform fee/i);
  const vatRate = vat ? pct(vat[1]) : 0;
  return {
    id: "flutterwave", name: "Flutterwave", ...r,
    localFlatNgn: 0, localFlatWaivedUnderNgn: 0, intlFlatNgn: 0,
    localCapNgn: cap ? num(cap[1]) : null,
    vatOnFee: vatRate > 0 && vatRate < 0.3 ? vatRate : 0,
    summary: `${+(r.localRate * 100).toFixed(2)}% local${split ? ` (${split[1]}% fee + ${split[2]}% platform fee)` : ""}${cap ? `, capped at ₦${cap[1]}` : ""}. ${+(r.intlRate * 100).toFixed(2)}% international.${vatRate ? ` ${+(vatRate * 100).toFixed(1)}% VAT is added to fees.` : ""}`,
  };
}

async function readLive(
  id: FeeRate["id"],
  url: string,
  parse: (text: string) => Omit<FeeRate, "status" | "checkedAt" | "sourceUrl"> | null,
): Promise<FeeRate> {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "text/html" },
      signal: AbortSignal.timeout(12_000),
      next: { revalidate: 86_400, tags: ["fee-rates"] },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = parse(pageText(await res.text()));
    if (!parsed) throw new Error("couldn't read the rates on the page");
    return { ...parsed, sourceUrl: url, status: "live", checkedAt: new Date().toISOString().slice(0, 10) };
  } catch (err) {
    console.warn(`[feeRates] ${id}: using verified fallback (${err instanceof Error ? err.message : err})`);
    return VERIFIED[id];
  }
}

/** Current rates for both providers. Cached for a day by Next's data cache. */
export async function getFeeRates(): Promise<FeeRate[]> {
  return Promise.all([
    readLive("paystack", PAYSTACK_URL, parsePaystack),
    readLive("flutterwave", FLUTTERWAVE_URL, parseFlutterwave),
  ]);
}
