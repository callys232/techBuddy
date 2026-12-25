import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/client";
import { getVerifiedEmail } from "@/lib/auth";
import { getPaypalAccessToken, paypalConfigured, PAYPAL_API } from "@/lib/paypal";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY ?? "";
const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY ?? "";

class CancelError extends Error {}

/* The subscription id column is shared by all providers; the id's shape says
 * which one issued it: Paystack "SUB_…", Stripe "sub_…", PayPal "I-…". */

async function paystackCodeFor(customerCode: string | null): Promise<string | null> {
  if (!customerCode) return null;
  const res = await fetch(`https://api.paystack.co/subscription?customer=${encodeURIComponent(customerCode)}`, {
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
  });
  const data = await res.json().catch(() => null);
  const subs = (data?.data ?? []) as { subscription_code: string; status: string }[];
  return subs.find((s) => s.status === "active" || s.status === "attention")?.subscription_code ?? null;
}

async function cancelPaystack(code: string) {
  if (!PAYSTACK_SECRET) throw new CancelError("Card payments aren't configured.");
  // Disabling needs the subscription's email token, which only the API knows.
  const res = await fetch(`https://api.paystack.co/subscription/${encodeURIComponent(code)}`, {
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
  });
  const data = await res.json().catch(() => null);
  const token = data?.data?.email_token as string | undefined;
  if (!token) throw new CancelError("Couldn't find that subscription with Paystack.");
  const off = await fetch("https://api.paystack.co/subscription/disable", {
    method: "POST",
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET}`, "Content-Type": "application/json" },
    body: JSON.stringify({ code, token }),
  });
  const result = await off.json().catch(() => null);
  if (!result?.status) throw new CancelError(result?.message ?? "Paystack didn't accept the cancellation.");
}

async function cancelStripe(id: string) {
  if (!STRIPE_SECRET) throw new CancelError("Card payments aren't configured.");
  // Stop renewal but keep access until the end of the period already paid for.
  const res = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(id)}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${STRIPE_SECRET}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "cancel_at_period_end=true",
  });
  if (!res.ok) throw new CancelError("Stripe didn't accept the cancellation.");
}

async function cancelPaypal(id: string) {
  if (!paypalConfigured()) throw new CancelError("PayPal isn't configured.");
  const token = await getPaypalAccessToken();
  const res = await fetch(`${PAYPAL_API}/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ reason: "Cancelled by the customer from their TechBuddy dashboard" }),
  });
  // 204 = cancelled; 422 = already cancelled, which is the outcome we want.
  if (!res.ok && res.status !== 422) throw new CancelError("PayPal didn't accept the cancellation.");
}

/** Stops a Premium subscription renewing. Access continues until the end of
 *  the period already paid for; nothing further is charged. */
export async function POST(req: NextRequest) {
  const email = await getVerifiedEmail(req);
  if (!email) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const supabase = createServerClient();
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("status, paystack_subscription_code, paystack_customer_code, current_period_end")
    .eq("email", email)
    .maybeSingle();

  if (!sub || sub.status === "inactive") {
    return NextResponse.json({ error: "You don't have an active subscription." }, { status: 400 });
  }
  if (sub.status === "non-renewing") {
    return NextResponse.json({ ok: true, status: "non-renewing", periodEnd: sub.current_period_end });
  }

  const code = sub.paystack_subscription_code;
  try {
    if (code?.startsWith("sub_")) await cancelStripe(code);
    else if (code?.startsWith("I-")) await cancelPaypal(code);
    else if (code?.startsWith("SUB_") || sub.paystack_customer_code) {
      const paystackCode = code?.startsWith("SUB_") ? code : await paystackCodeFor(sub.paystack_customer_code);
      if (!paystackCode) throw new CancelError("Couldn't find that subscription with Paystack.");
      await cancelPaystack(paystackCode);
    }
    // No provider id: crypto or points time, which never renews. Nothing to stop.
  } catch (err) {
    const message = err instanceof CancelError ? err.message : "Couldn't reach the payment provider.";
    return NextResponse.json({ error: `${message} Email us and we'll cancel it for you straight away.` }, { status: 502 });
  }

  await supabase.from("subscriptions").update({ status: "non-renewing" }).eq("email", email);
  return NextResponse.json({ ok: true, status: "non-renewing", periodEnd: sub.current_period_end });
}
