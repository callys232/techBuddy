import { NextResponse, type NextRequest } from "next/server";
import { verifyWatchToken, claimAdToken, isAdViewVerified, adVerificationConfigured, MAX_WATCHES_PER_DAY } from "@/lib/adToken";
import { awardPoints, countTodayTransactions, POINTS_RULES } from "@/lib/points";

export async function POST(req: NextRequest) {
  if (!adVerificationConfigured()) {
    return NextResponse.json({ error: "Sponsored videos aren't available right now." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const token = body?.token as string | undefined;
  if (!token) return NextResponse.json({ error: "token is required" }, { status: 400 });

  const verified = verifyWatchToken(token);
  if (!verified) {
    return NextResponse.json({ error: "Invalid or expired watch session" }, { status: 400 });
  }

  // Only pay once the ad network has confirmed, server to server, that the ad
  // was really shown. A timer alone proves nothing: a script can wait 15s.
  if (!(await isAdViewVerified(verified.jti))) {
    return NextResponse.json({ error: "We haven't had confirmation from the ad network yet. Give it a few seconds and try again." }, { status: 409 });
  }

  // Claim the jti before awarding anything — a second submission of the same
  // token fails this insert (unique constraint) and never reaches awardPoints.
  const claimed = await claimAdToken(verified.jti, verified.email);
  if (!claimed) {
    return NextResponse.json({ error: "This watch session was already claimed" }, { status: 409 });
  }

  const watchedToday = await countTodayTransactions(verified.email, "watch_ad");
  if (watchedToday >= MAX_WATCHES_PER_DAY) {
    return NextResponse.json({ error: "Daily limit reached. Come back tomorrow." }, { status: 429 });
  }

  const balance = await awardPoints(verified.email, POINTS_RULES.watchAd, "watch_ad");
  return NextResponse.json({ balance, earned: POINTS_RULES.watchAd });
}
