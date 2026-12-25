import { NextResponse, type NextRequest } from "next/server";
import { issueWatchToken, adVerificationConfigured, MIN_WATCH_SECONDS, MAX_WATCHES_PER_DAY } from "@/lib/adToken";
import { countTodayTransactions, POINTS_RULES } from "@/lib/points";
import { getVerifiedEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!adVerificationConfigured()) {
    return NextResponse.json({ error: "Sponsored videos aren't available right now." }, { status: 503 });
  }

  const email = await getVerifiedEmail(req);
  if (!email) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const watchedToday = await countTodayTransactions(email, "watch_ad");
  if (watchedToday >= MAX_WATCHES_PER_DAY) {
    return NextResponse.json({ error: "Daily limit reached. Come back tomorrow." }, { status: 429 });
  }

  // The jti goes to the ad network as its sub id and comes back in its postback.
  const { token, jti } = issueWatchToken(email);
  return NextResponse.json({ token, subId: jti, minWatchSeconds: MIN_WATCH_SECONDS, reward: POINTS_RULES.watchAd });
}
