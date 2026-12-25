/**
 * Nigerian tax rules used by the free tools. Pure functions, no React, so the
 * calculators, shared-result previews and tests all use the same numbers.
 *
 * Sources: Nigeria Tax Act 2025 (in force 1 January 2026), as summarised by
 * the Nigeria Revenue Service (formerly FIRS) and professional advisers.
 * Where published versions disagree, the tool says so instead of guessing.
 * Last checked: December 2026.
 */

export const TAX_RULES_CHECKED = "December 2026";

/* ── Personal income tax (PAYE) — Nigeria Tax Act 2025 ─────────────────── */

/** Annual bands: each `upTo` is the top of the band (cumulative ₦). */
export const PAYE_BANDS_2026 = [
  { upTo: 800_000, rate: 0 },
  { upTo: 3_000_000, rate: 0.15 },
  { upTo: 12_000_000, rate: 0.18 },
  { upTo: 25_000_000, rate: 0.21 },
  { upTo: 50_000_000, rate: 0.23 },
  { upTo: Infinity, rate: 0.25 },
] as const;

/** The pre-2026 bands (Personal Income Tax Act), for comparison only. */
export const PAYE_BANDS_2025 = [
  { upTo: 300_000, rate: 0.07 },
  { upTo: 600_000, rate: 0.11 },
  { upTo: 1_100_000, rate: 0.15 },
  { upTo: 1_600_000, rate: 0.19 },
  { upTo: 3_200_000, rate: 0.21 },
  { upTo: Infinity, rate: 0.24 },
] as const;

export const PENSION_RATE = 0.08; // employee share, of basic + housing + transport
export const NHF_RATE = 0.025; // of basic; voluntary under the new rules
export const RENT_RELIEF_RATE = 0.2;
export const RENT_RELIEF_CAP = 500_000;
/** National minimum wage (Minimum Wage Act 2024); earners at or below it pay no PAYE. */
export const MINIMUM_WAGE_MONTHLY = 70_000;

type Band = { upTo: number; rate: number };

export interface BandSlice {
  from: number;
  to: number;
  rate: number;
  taxed: number;
  tax: number;
}

/** Tax on an annual taxable amount, with the slice taxed in each band. */
export function taxByBands(taxable: number, bands: readonly Band[]): { tax: number; slices: BandSlice[] } {
  const slices: BandSlice[] = [];
  let from = 0;
  let tax = 0;
  for (const band of bands) {
    if (taxable <= from) break;
    const taxed = Math.min(taxable, band.upTo) - from;
    const t = taxed * band.rate;
    slices.push({ from, to: Math.min(taxable, band.upTo), rate: band.rate, taxed, tax: t });
    tax += t;
    from = band.upTo;
  }
  return { tax, slices };
}

export interface PayeInput {
  /** Monthly amounts in ₦. */
  basic: number;
  housing: number;
  transport: number;
  other: number;
  /** Annual rent the employee pays, ₦. */
  annualRent: number;
  pension: boolean;
  nhf: boolean;
}

export interface PayeResult {
  annualGross: number;
  pension: number;
  nhf: number;
  rentRelief: number;
  taxable: number;
  annualTax: number;
  monthlyTax: number;
  monthlyNet: number;
  effectiveRate: number;
  slices: BandSlice[];
  minimumWageEarner: boolean;
  /** Same pay under the 2025 rules, for comparison. */
  old: { taxable: number; annualTax: number; monthlyNet: number };
}

const clampMoney = (n: number) => (Number.isFinite(n) && n > 0 ? Math.min(n, 10_000_000_000) : 0);

export function computePaye(input: PayeInput): PayeResult {
  const basic = clampMoney(input.basic) * 12;
  const housing = clampMoney(input.housing) * 12;
  const transport = clampMoney(input.transport) * 12;
  const other = clampMoney(input.other) * 12;
  const annualGross = basic + housing + transport + other;

  const pension = input.pension ? (basic + housing + transport) * PENSION_RATE : 0;
  const nhf = input.nhf ? basic * NHF_RATE : 0;
  const rentRelief = Math.min(clampMoney(input.annualRent) * RENT_RELIEF_RATE, RENT_RELIEF_CAP);

  const taxable = Math.max(0, annualGross - pension - nhf - rentRelief);
  const minimumWageEarner = annualGross > 0 && annualGross <= MINIMUM_WAGE_MONTHLY * 12;
  const banded = taxByBands(taxable, PAYE_BANDS_2026);
  const annualTax = minimumWageEarner ? 0 : banded.tax;
  const slices = minimumWageEarner ? [] : banded.slices;

  // 2025 rules: consolidated relief allowance of ₦200k or 1% of gross
  // (whichever is higher) plus 20% of gross; no rent relief.
  const cra = Math.max(200_000, annualGross * 0.01) + annualGross * 0.2;
  const oldTaxable = Math.max(0, annualGross - pension - nhf - cra);
  const oldTax = taxByBands(oldTaxable, PAYE_BANDS_2025).tax;

  const deductions = pension + nhf;
  return {
    annualGross,
    pension,
    nhf,
    rentRelief,
    taxable,
    annualTax,
    monthlyTax: annualTax / 12,
    monthlyNet: (annualGross - deductions - annualTax) / 12,
    effectiveRate: annualGross > 0 ? annualTax / annualGross : 0,
    slices,
    minimumWageEarner,
    old: { taxable: oldTaxable, annualTax: oldTax, monthlyNet: (annualGross - deductions - oldTax) / 12 },
  };
}

/* ── Company income tax — small company test ───────────────────────────── */

/** The approved print copy of the Act uses ₦100m; some versions say ₦50m. */
export const SMALL_CO_TURNOVER = 100_000_000;
export const SMALL_CO_TURNOVER_DISPUTED_FLOOR = 50_000_000;
export const SMALL_CO_FIXED_ASSETS = 250_000_000;
export const CIT_RATE = 0.3;
export const DEVELOPMENT_LEVY_RATE = 0.04;
export const VAT_RATE = 0.075;

export interface CompanyInput {
  turnover: number;
  fixedAssets: number;
  /** Assessable profit for the year; 0 if unknown. */
  profit: number;
  professionalServices: boolean;
}

export type CompanyVerdict = "small" | "small-check" | "not-small";

export interface CompanyResult {
  verdict: CompanyVerdict;
  reasons: string[];
  cit: number;
  developmentLevy: number;
  total: number;
}

export function checkCompany(input: CompanyInput): CompanyResult {
  const turnover = clampMoney(input.turnover);
  const assets = clampMoney(input.fixedAssets);
  const profit = clampMoney(input.profit);
  const reasons: string[] = [];

  if (input.professionalServices) reasons.push("Professional services firms can't be small companies, whatever their size.");
  if (turnover > SMALL_CO_TURNOVER) reasons.push("Turnover is above ₦100 million.");
  if (assets > SMALL_CO_FIXED_ASSETS) reasons.push("Fixed assets are above ₦250 million.");

  if (reasons.length) {
    const cit = profit * CIT_RATE;
    const developmentLevy = profit * DEVELOPMENT_LEVY_RATE;
    return { verdict: "not-small", reasons, cit, developmentLevy, total: cit + developmentLevy };
  }
  const verdict: CompanyVerdict = turnover > SMALL_CO_TURNOVER_DISPUTED_FLOOR ? "small-check" : "small";
  return { verdict, reasons, cit: 0, developmentLevy: 0, total: 0 };
}

/* ── VAT ───────────────────────────────────────────────────────────────── */

export function addVat(net: number, rate = VAT_RATE) {
  const n = clampMoney(net);
  const vat = n * rate;
  return { net: n, vat, gross: n + vat };
}

export function removeVat(gross: number, rate = VAT_RATE) {
  const g = clampMoney(gross);
  const net = g / (1 + rate);
  return { net, vat: g - net, gross: g };
}

/* ── Profit margin ─────────────────────────────────────────────────────── */

export function marginFromPrice(cost: number, price: number) {
  const c = clampMoney(cost);
  const p = clampMoney(price);
  const profit = p - c;
  return { cost: c, price: p, profit, margin: p > 0 ? profit / p : 0, markup: c > 0 ? profit / c : 0 };
}

/** Price that gives `margin` (0–0.95) on `cost`. */
export function priceForMargin(cost: number, margin: number) {
  const m = Math.min(Math.max(margin, 0), 0.95);
  const c = clampMoney(cost);
  const price = c / (1 - m);
  return marginFromPrice(c, price);
}

export const fmtNaira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
export const fmtPct = (n: number, dp = 1) => `${(n * 100).toFixed(dp).replace(/\.0+$/, "")}%`;
