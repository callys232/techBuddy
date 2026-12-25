import { createHmac, timingSafeEqual, randomUUID } from "crypto";
import { createServerClient } from "@/lib/supabase/client";

/** Minimum seconds a "watch ad" session must run before it's accepted as real. */
export const MIN_WATCH_SECONDS = 15;
/** Max ad-watch rewards per email per calendar day — keeps this from being a free-points faucet. */
export const MAX_WATCHES_PER_DAY = 5;

function secret(): string {
  const s = process.env.AD_TOKEN_SECRET;
  if (!s) throw new Error("AD_TOKEN_SECRET is not configured");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

/** Points are only paid for a sponsored video when the ad network confirms
 *  the view server to server. Both the embed and the postback secret must be
 *  set; without them the "watch a video" option is switched off entirely,
 *  instead of paying out for a countdown with no ad. */
export function adVerificationConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_AD_SCRIPT_URL && process.env.AD_POSTBACK_SECRET && process.env.AD_TOKEN_SECRET);
}

/** Issues an opaque, tamper-evident token binding an email, start timestamp,
 *  and a random jti. The jti is passed to the ad network as its sub id, comes
 *  back in the network's postback, and makes the token single-use once it's
 *  recorded in used_ad_tokens at claim time. */
export function issueWatchToken(email: string): { token: string; jti: string } {
  const jti = randomUUID();
  const payload = JSON.stringify({ email: email.toLowerCase().trim(), startedAt: Date.now(), jti });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return { token: `${encoded}.${sign(encoded)}`, jti };
}

/** Checks the postback's shared secret in constant time. */
export function postbackSecretMatches(given: string | null): boolean {
  const expected = process.env.AD_POSTBACK_SECRET;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Records the ad network's confirmation that the view for this jti happened. */
export async function recordVerifiedAdView(jti: string, networkRef: string | null): Promise<void> {
  const supabase = createServerClient();
  const { error } = await supabase.from("verified_ad_views").insert({ jti, network_ref: networkRef });
  if (error && error.code !== "23505") throw new Error(error.message);
}

export async function isAdViewVerified(jti: string): Promise<boolean> {
  const supabase = createServerClient();
  const { data } = await supabase.from("verified_ad_views").select("jti").eq("jti", jti).maybeSingle();
  return !!data;
}

/** Verifies signature + minimum elapsed watch time. Returns the bound email
 *  and jti, or null. Does NOT check whether the jti was already spent —
 *  that's the caller's job (see watch-ad/complete), since it requires a DB
 *  round-trip this pure function shouldn't own. */
export function verifyWatchToken(token: string): { email: string; jti: string } | null {
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expected = sign(encoded);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expected);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) return null;

  let parsed: { email: string; startedAt: number; jti: string };
  try {
    parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (!parsed.jti) return null;

  const elapsedSeconds = (Date.now() - parsed.startedAt) / 1000;
  if (elapsedSeconds < MIN_WATCH_SECONDS) return null;
  // A stale token (e.g. > 1 hour old) is rejected too — closes the loophole of
  // stockpiling start tokens and replaying them all at once.
  if (elapsedSeconds > 60 * 60) return null;

  return { email: parsed.email, jti: parsed.jti };
}

/** Atomically marks a jti as spent — the unique primary key on used_ad_tokens
 *  means a second claim of the same jti fails the insert instead of racing a
 *  separate read-then-write check. Returns true only on the first claim. */
export async function claimAdToken(jti: string, email: string): Promise<boolean> {
  const supabase = createServerClient();
  const { error } = await supabase.from("used_ad_tokens").insert({ jti, email });
  return !error;
}
