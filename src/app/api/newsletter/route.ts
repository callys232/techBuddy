import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { newsletterSchema } from "@/lib/validations/contact";
import { createServerClient } from "@/lib/supabase/client";
import { getResendClient } from "@/lib/email/resend";

export async function POST(req: Request) {
  const allowed = await checkRateLimit("newsletter", getClientIp(req), 5);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests — try again in a minute." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const data = newsletterSchema.parse(body);

    const supabase = createServerClient();
    const { error } = await supabase
      .from("newsletter_subs")
      .upsert(
        { email: data.email, tags: data.tags ?? [], status: "active" },
        { onConflict: "email" },
      );
    if (error) throw error;

    /* Welcome email */
    const resend = getResendClient();
    if (resend) {
      await resend.emails
        .send({
          from: "TechBuddy Africa <noreply@techbuddy.ng>",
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
          <p>In the meantime, explore our <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://techbuddy.ng"}/blog">blog</a> or get a <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://techbuddy.ng"}/quote">free project quote</a>.</p>
          <p>— TechBuddy Africa</p>
        `,
        })
        .catch(() => null);
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
