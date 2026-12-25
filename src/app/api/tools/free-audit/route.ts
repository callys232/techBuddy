import { NextResponse } from "next/server";
import { AuditError, normalizeAuditUrl, runAudit } from "@/lib/audit/engine";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

/* The free, instant audit: no sign-up. One homepage, about 25 checks. */
export const maxDuration = 30;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const url = normalizeAuditUrl(body?.url);
  if (!url) {
    return NextResponse.json({ error: "Enter your website address, e.g. yourbusiness.com" }, { status: 400 });
  }

  const allowed = await checkRateLimit("free-audit", getClientIp(req), 6);
  if (!allowed) {
    return NextResponse.json({ error: "That's a lot of checks in a row. Give it a minute and try again." }, { status: 429 });
  }

  try {
    const report = await runAudit(url);
    return NextResponse.json({ report });
  } catch (err: unknown) {
    const message = err instanceof AuditError ? err.message : `We couldn't check ${new URL(url).hostname}. Try again in a moment.`;
    if (!(err instanceof AuditError)) console.error("[free-audit]", err);
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
