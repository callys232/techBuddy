import { createServerClient } from "@/lib/supabase/client";

/** Earn amounts — tune here, not scattered across call sites. Only rules
 *  that something actually awards belong here: listing an earn method that
 *  never pays out is a broken promise to the user. */
export const POINTS_RULES = {
  watchAd: 10,
} as const;

/** Crypto top-up conversion — 100 points per $1. */
export const POINTS_PER_USD = 100;
export const TOPUP_PRESETS_USD = [5, 10, 25, 50] as const;

/** What points can buy. Every reward here must be delivered by
 *  fulfillReward() when it's redeemed. The premium resume templates are sold
 *  in the store (a permanent unlock), so they aren't duplicated here.
 *  A month of Premium costs the same in points as paying directly ($5). */
export const POINTS_REWARDS = [
  { id: "resume-premium-month", label: "1 month of TechBuddy Premium",     cost: 500 },
  { id: "quote-discount-10",    label: "₦50k off your next project quote", cost: 2000 },
] as const;

export type RewardId = (typeof POINTS_REWARDS)[number]["id"];

function normalize(email: string) {
  return email.toLowerCase().trim();
}

export async function getPointsBalance(email: string): Promise<number> {
  try {
    const supabase = createServerClient();
    const { data } = await supabase
      .from("points_balances")
      .select("balance")
      .eq("email", normalize(email))
      .maybeSingle();
    return data?.balance ?? 0;
  } catch {
    return 0;
  }
}

/** Credits points atomically (see award_points in migration 007). Pass `ref`
 *  for anything triggered by an external event (payment webhooks): a repeat
 *  delivery with the same ref is a no-op instead of a double credit. */
export async function awardPoints(email: string, amount: number, reason: string, ref?: string): Promise<number> {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc("award_points", {
    p_email: normalize(email),
    p_amount: amount,
    p_reason: reason,
    p_ref: ref ?? null,
  });
  if (error) throw new Error(`Could not award points: ${error.message}`);
  return data ?? 0;
}

/** Counts how many times `reason` was awarded to this email since UTC midnight — used for daily caps. */
export async function countTodayTransactions(email: string, reason: string): Promise<number> {
  const supabase = createServerClient();
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const { count } = await supabase
    .from("points_transactions")
    .select("id", { count: "exact", head: true })
    .eq("email", normalize(email))
    .eq("reason", reason)
    .gte("created_at", startOfDay.toISOString());

  return count ?? 0;
}

/** Grants what a reward unlocks. Premium extends the subscriptions row; the
 *  quote discount is delivered by the redeem route (a code emailed to the
 *  customer and the team), since it's applied by a person at quote time. */
export async function fulfillReward(email: string, rewardId: RewardId): Promise<void> {
  if (rewardId !== "resume-premium-month") return;

  const supabase = createServerClient();
  const normalized = normalize(email);

  const { data: existing } = await supabase
    .from("subscriptions")
    .select("current_period_end, status")
    .eq("email", normalized)
    .maybeSingle();

  const base =
    existing?.status === "active" && existing.current_period_end && new Date(existing.current_period_end) > new Date()
      ? new Date(existing.current_period_end)
      : new Date();
  const periodEnd = new Date(base.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

  await supabase.from("subscriptions").upsert(
    { email: normalized, status: "active", plan: "TechBuddy Premium (points)", current_period_end: periodEnd },
    { onConflict: "email" }
  );
}

/** Debits points atomically — the balance check and the write are a single
 *  UPDATE ... WHERE balance >= amount, so concurrent spends can't overdraw.
 *  Throws "Not enough points" if the balance can't cover it. */
export async function spendPoints(email: string, amount: number, reason: string): Promise<number> {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc("spend_points", {
    p_email: normalize(email),
    p_amount: amount,
    p_reason: reason,
  });
  if (error) {
    if (error.message.includes("insufficient_points")) throw new Error("Not enough points");
    throw new Error(`Could not spend points: ${error.message}`);
  }
  return data ?? 0;
}
