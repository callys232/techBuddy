import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { newsletterSchema } from "@/lib/validations/contact";
import { storeRow, deliveryFailed, badRequest } from "@/lib/leads";
import { getResendClient } from "@/lib/email/resend";
import { SITE_URL } from "@/lib/site";
import { fromAs } from "@/lib/email/config";

export async function POST(req: Request) {
  const allowed = await checkRateLimit("newsletter", getClientIp(req), 5);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests — try again in a minute." }, { status: 429 });
  }

  const parsed = newsletterSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error);
  const data = parsed.data;

  // A subscription only exists if it was saved; no list, no "you're in".
  const stored = await storeRow("newsletter_subs", { email: data.email, tags: data.tags ?? [], status: "active" }, { onConflict: "email" });
  if (!stored) return deliveryFailed();

  {

    /* Welcome email */
    const resend = getResendClient();
    if (resend) {
      await resend.emails
        .send({
          from: fromAs("TechBuddy Africa"),
          to: data.email,
          subject: "Welcome to the TechBuddy newsletter",
          html: `
          <p>Welcome aboard 👋</p>
          <p>You'll hear from us roughly twice a month with:</p>
          <ul>
            <li>Deep-dives on building software for African markets</li>
            <li>Nigerian tech news worth reading</li>
            <li>Behind-the-scenes from products we're shipping</li>
            <li>Free resources and tools for founders and engineers</li>
          </ul>
          <p>No spam. Unsubscribe any time by replying "unsubscribe" to any email.</p>
          <p>In the meantime, explore our <a href="${SITE_URL}/blog">blog</a> or get a <a href="${SITE_URL}/quote">free project quote</a>.</p>
          <p>— TechBuddy Africa</p>
        `,
        })
        .catch(() => null);
    }

  }
  return NextResponse.json({ ok: true });
}
