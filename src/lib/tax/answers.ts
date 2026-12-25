/**
 * Validates the answers carried in a shared result link for the tax and
 * money tools. Anything malformed returns null and the tool starts fresh.
 */
import type { CompanyInput, PayeInput } from "@/lib/tax/nigeria";

type Raw = Record<string, unknown> | null | undefined;

const num = (v: unknown, max = 10_000_000_000): number | null =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? v : null;
const bool = (v: unknown): boolean | null => (typeof v === "boolean" ? v : null);

function pick<T extends Record<string, unknown>>(raw: Raw, spec: { [K in keyof T]: (v: unknown) => T[K] | null }): T | null {
  if (!raw) return null;
  const out = {} as T;
  for (const key of Object.keys(spec) as (keyof T)[]) {
    const v = spec[key](raw[key as string]);
    if (v === null) return null;
    out[key] = v;
  }
  return out;
}

export function cleanPayeAnswers(raw: Raw): PayeInput | null {
  return pick<PayeInput & Record<string, unknown>>(raw, {
    basic: (v) => num(v), housing: (v) => num(v), transport: (v) => num(v), other: (v) => num(v),
    annualRent: (v) => num(v), pension: bool, nhf: bool,
  });
}

export function cleanCompanyAnswers(raw: Raw): CompanyInput | null {
  return pick<CompanyInput & Record<string, unknown>>(raw, {
    turnover: (v) => num(v), fixedAssets: (v) => num(v), profit: (v) => num(v), professionalServices: bool,
  });
}

export interface MarginAnswers extends Record<string, unknown> {
  mode: "price" | "target";
  cost: number;
  price: number;
  target: number;
}

export function cleanMarginAnswers(raw: Raw): MarginAnswers | null {
  return pick<MarginAnswers>(raw, {
    mode: (v) => (v === "price" || v === "target" ? v : null),
    cost: (v) => num(v), price: (v) => num(v), target: (v) => num(v, 95),
  });
}
