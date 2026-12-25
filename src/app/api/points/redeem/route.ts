import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { spendPoints, awardPoints, fulfillReward, POINTS_REWARDS, type RewardId } from "@/lib/points";
import { getVerifiedEmail } from "@/lib/auth";
import { getResendClient } from "@/lib/email/resend";
import { escapeHtml } from "@/lib/html";

const FROM = process.env.EMAIL_FROM ?? "TechBuddy <noreply@techbuddy.ng>";
const TEAM_EMAIL = process.env.TEAM_EMAIL ?? "team@techbuddy.ng";

/** A short code the customer quotes and the team can look up in the ledger. */
function discountCode(): string {
  return `Q50-${randomBytes(4).toString("hex").toUpperCase()}`;
}

/** The quote discount is applied by a person, so both sides get the code in
 *  writing. Email failure doesn't undo the redemption: the code is also in
 *  the customer's points history on the dashboard. */
async function sendDiscountEmails(email: string, code: string): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;
  const safe = escapeHtml(code);
  await Promise.allSettled([
    resend.emails.send({
      from: FROM,
      to: TEAM_EMAIL,
      replyTo: email,
      subject: `Points redeemed: ₦50k off a quote (${code})`,
      html: `<p>${escapeHtml(email)} redeemed 2,000 points for <strong>₦50,000 off their next project quote</strong>.</p><p>Code: <strong>${safe}</strong></p><p>Apply it when you send their quote. It appears in their points history as <code>redeem:quote-discount-10:${safe}</code>.</p>`,
    }),
    resend.emails.send({
      from: FROM,
      to: email,
      subject: "Your ₦50,000 TechBuddy quote discount",
      html: `<p>Thanks for redeeming your points. Your code is <strong>${safe}</strong>.</p><p>Mention it when you ask us for a quote, or reply to this email. We'll take ₦50,000 off your next project quote. Our team has a copy too.</p>`,
    }),
  ]);
}

export async function POST(req: NextRequest) {
  const email = await getVerifiedEmail(req);
  if (!email) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const rewardId = body?.rewardId as RewardId | undefined;
  const reward = POINTS_REWARDS.find((r) => r.id === rewardId);
  if (!reward) return NextResponse.json({ error: "Unknown reward" }, { status: 400 });

  const code = reward.id === "quote-discount-10" ? discountCode() : null;
  const reason = code ? `redeem:${reward.id}:${code}` : `redeem:${reward.id}`;

  let balance: number;
  try {
    balance = await spendPoints(email, reward.cost, reason);
  } catch (err) {
    const notEnough = err instanceof Error && err.message === "Not enough points";
    return NextResponse.json({ error: notEnough ? "Not enough points" : "Couldn't redeem right now. Please try again." }, { status: notEnough ? 400 : 503 });
  }

  try {
    await fulfillReward(email, reward.id);
  } catch {
    // Points were taken but the reward didn't go through: give them back.
    await awardPoints(email, reward.cost, `refund:${reward.id}`).catch(() => null);
    return NextResponse.json({ error: "Couldn't apply that reward, so your points were returned. Please try again." }, { status: 503 });
  }

  if (code) await sendDiscountEmails(email, code);
  return NextResponse.json({ balance, reward, code });
}
