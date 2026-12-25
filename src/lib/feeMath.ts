import type { FeeRate } from "@/lib/feeRates";

/** Per-transaction fee in ₦ before any VAT, exactly as each provider publishes it. */
export function feeFor(rate: FeeRate, amountNgn: number, card: "local" | "intl"): number {
  if (card === "intl") return amountNgn * rate.intlRate + rate.intlFlatNgn;
  const flat = rate.localFlatWaivedUnderNgn && amountNgn < rate.localFlatWaivedUnderNgn ? 0 : rate.localFlatNgn;
  const fee = amountNgn * rate.localRate + flat;
  return rate.localCapNgn ? Math.min(fee, rate.localCapNgn) : fee;
}
