import { NextResponse, type NextRequest } from "next/server";
import { postbackSecretMatches, recordVerifiedAdView } from "@/lib/adToken";

/**
 * Server-to-server reward callback from the ad network, fired when it has
 * actually shown the ad. Configure the network's postback URL as:
 *
 *   https://<your site>/api/points/earn/watch-ad/postback?secret=<AD_POSTBACK_SECRET>&sub_id={SUB_ID}&ref={TRANSACTION_ID}
 *
 * using the network's own macro names for the sub id and transaction id.
 * Accepts GET (most networks) or POST with the same fields.
 */
async function handle(req: NextRequest) {
  const url = new URL(req.url);
  let fields: Record<string, string | null> = {
    secret: url.searchParams.get("secret"),
    sub_id: url.searchParams.get("sub_id") ?? url.searchParams.get("subid"),
    ref: url.searchParams.get("ref"),
  };
  if (req.method === "POST" && !fields.sub_id) {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const s = (v: unknown) => (typeof v === "string" ? v : null);
    fields = { secret: fields.secret ?? s(body?.secret), sub_id: s(body?.sub_id) ?? s(body?.subid), ref: s(body?.ref) };
  }

  if (!postbackSecretMatches(fields.secret)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const jti = fields.sub_id?.trim();
  if (!jti || !/^[0-9a-f-]{36}$/i.test(jti)) {
    return NextResponse.json({ error: "Missing or invalid sub_id" }, { status: 400 });
  }

  try {
    await recordVerifiedAdView(jti, fields.ref?.slice(0, 200) ?? null);
  } catch {
    return NextResponse.json({ error: "Try again" }, { status: 500 }); // the network will retry
  }
  return NextResponse.json({ ok: true });
}

export const GET = handle;
export const POST = handle;
