import { NextResponse } from "next/server";
import { assertPublicHost, normalizeAuditUrl } from "@/lib/audit/engine";
import { PageSpeedError, runPageSpeed, type Strategy } from "@/lib/audit/pagespeed";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

/* Google's speed test for one page. Separate from the main audit because it
   takes 10–30 seconds; the page shows the quick checks first. */
export const maxDuration = 60;

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const url = normalizeAuditUrl(params.get("url"));
  const strategy: Strategy = params.get("strategy") === "desktop" ? "desktop" : "mobile";
  if (!url) return NextResponse.json({ error: "A website address is required." }, { status: 400 });

  try {
    await assertPublicHost(url);
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "This address can't be tested." }, { status: 400 });
  }

  const allowed = await checkRateLimit("free-audit-speed", getClientIp(req), 12);
  if (!allowed) return NextResponse.json({ error: "Too many speed tests in a row. Try again in a minute." }, { status: 429 });

  try {
    const result = await runPageSpeed(url, strategy);
    return NextResponse.json({ result }, { headers: { "Cache-Control": "no-store" } });
  } catch (err: unknown) {
    if (err instanceof PageSpeedError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: "Google's speed test didn't respond. Try again shortly." }, { status: 502 });
  }
}
