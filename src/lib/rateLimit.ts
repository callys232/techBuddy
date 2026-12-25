import { createServerClient } from "@/lib/supabase/client";

const WINDOW_MS = 60_000;

/* Fallback when Supabase can't be reached. It only counts requests on this
 * server instance, so it's looser than the shared limit, but it means an
 * outage no longer switches limits off for paid AI routes. */
const memory = new Map<string, { count: number; start: number }>();

function memoryLimit(key: string, limit: number, now: number): boolean {
  if (memory.size > 5000) {
    for (const [k, v] of memory) if (now - v.start > WINDOW_MS) memory.delete(k);
  }
  const entry = memory.get(key);
  if (!entry || now - entry.start > WINDOW_MS) {
    memory.set(key, { count: 1, start: now });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

/**
 * Fixed-window rate limit backed by Supabase, so it holds across serverless
 * instances. If Supabase isn't configured or the check errors, it falls back
 * to a per-instance in-memory limit instead of letting every request through.
 */
export async function checkRateLimit(bucket: string, identifier: string, limit: number): Promise<boolean> {
  const key = `${bucket}:${identifier}`;
  const now = Date.now();
  try {
    const supabase = createServerClient();

    const { data: existing, error } = await supabase
      .from("rate_limits")
      .select("count, window_start")
      .eq("key", key)
      .maybeSingle();
    if (error) throw error;

    if (!existing || now - new Date(existing.window_start).getTime() > WINDOW_MS) {
      const { error: upsertError } = await supabase.from("rate_limits").upsert({ key, count: 1, window_start: new Date(now).toISOString() }, { onConflict: "key" });
      if (upsertError) throw upsertError;
      return true;
    }

    if (existing.count >= limit) return false;

    await supabase.from("rate_limits").update({ count: existing.count + 1 }).eq("key", key);
    return true;
  } catch {
    return memoryLimit(key, limit, now);
  }
}

/** Best-effort client IP from standard proxy headers — Vercel sets x-forwarded-for. */
export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
