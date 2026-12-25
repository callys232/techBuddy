import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createServerClient } from "@/lib/supabase/client";

const IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET ?? "";

interface NowPaymentsIpn {
  payment_id?: string | number;
  order_id: string;
  payment_status: string;
  [key: string]: unknown;
}

/** NOWPayments signs the IPN body as HMAC-SHA512 of the JSON re-serialized with
 *  keys sorted alphabetically (recursively) and no extra whitespace. */
function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, sortKeys(v)])
    );
  }
  return value;
}

function verifySignature(payload: NowPaymentsIpn, signature: string): boolean {
  const sorted = JSON.stringify(sortKeys(payload));
  const expected = crypto.createHmac("sha512", IPN_SECRET).update(sorted).digest("hex");
  const sigBuf = Buffer.from(signature, "hex");
  const expectedBuf = Buffer.from(expected, "hex");
  return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
}

/** NOWPayments IPN webhook — verifies the HMAC signature, then grants 30 days
 *  of Resume Premium on a finished/confirmed payment. */
export async function POST(req: Request) {
  if (!IPN_SECRET) {
    return NextResponse.json({ error: "Payments not configured" }, { status: 503 });
  }

  const raw = await req.text();
  const signature = req.headers.get("x-nowpayments-sig");
  let payload: NowPaymentsIpn;
  try {
    payload = JSON.parse(raw) as NowPaymentsIpn;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!signature || !verifySignature(payload, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const [prefix, rawEmail] = payload.order_id?.split(":") ?? [];
  // Top-up IPNs carry a "topup:" order_id and are handled by their own route.
  if (prefix !== "resume-premium") return NextResponse.json({ ok: true });
  const email = rawEmail?.toLowerCase().trim();
  if (!email) return NextResponse.json({ ok: true }); // nothing to attribute this to

  if (payload.payment_status === "finished" || payload.payment_status === "confirmed") {
    const supabase = createServerClient();

    try {
      // "confirmed" and "finished" (and retries) all arrive for one payment.
      // Only the first may add time; a repeat fails this insert and stops here.
      const paymentKey = `nowpayments:${payload.payment_id ?? payload.order_id}`;
      const { error: dupe } = await supabase.from("processed_payments").insert({ id: paymentKey, email });
      if (dupe?.code === "23505") return NextResponse.json({ ok: true }); // already processed
      if (dupe) return NextResponse.json({ error: "Try again" }, { status: 500 }); // provider will retry

      // Renewing early adds 30 days to the time already paid for, instead of
      // restarting the clock and throwing the unused days away.
      const { data: existing } = await supabase
        .from("subscriptions")
        .select("status, current_period_end")
        .eq("email", email)
        .maybeSingle();
      const currentEnd = existing?.current_period_end ? new Date(existing.current_period_end).getTime() : 0;
      const base = existing?.status !== "inactive" && currentEnd > Date.now() ? currentEnd : Date.now();
      const periodEnd = new Date(base + 30 * 24 * 60 * 60 * 1000).toISOString();

      await supabase.from("subscriptions").upsert(
        {
          email,
          status: "active",
          plan: "Resume Premium (Crypto)",
          paystack_customer_code: null,
          paystack_subscription_code: null,
          current_period_end: periodEnd,
        },
        { onConflict: "email" }
      );
    } catch {
      // best-effort — NOWPayments retries IPNs, so a transient DB error isn't fatal here
    }
  }

  return NextResponse.json({ ok: true });
}
