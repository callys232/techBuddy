import { NextResponse } from "next/server";
import { storeRow, emailWasSent, deliveryFailed } from "@/lib/leads";
import { getResendClient } from "@/lib/email/resend";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { escapeDeep, safeHref } from "@/lib/html";
import { validateEmail } from "@/lib/validate";
import { TEAM_EMAIL, fromAs } from "@/lib/email/config";


export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { name, email, company, stage, investType, pitch, funding, url } =
    body ?? {};

  if (!name || !email || !pitch) {
    return NextResponse.json(
      { error: "name, email and pitch are required" },
      { status: 400 },
    );
  }

  if (validateEmail(String(email))) {
    return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
  }

  const allowed = await checkRateLimit("invest-apply", getClientIp(req), 3);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests — try again in a minute." }, { status: 429 });
  }

  // Everything below is interpolated into HTML email — escape it all.
  const h = escapeDeep({ name, email, company, stage, investType, pitch, funding });
  const href = safeHref(url);
  const urlHtml = href ? `<a href="${escapeDeep(href)}">${escapeDeep(href)}</a>` : "—";
  const resend = getResendClient();

  const [stored, alerted] = await Promise.all([
    storeRow("invest_applications", {
      name,
      email,
      company: company ?? null,
      stage: stage ?? null,
      invest_type: investType ?? null,
      pitch,
      funding: funding ?? null,
      url: url ?? null,
    }),
    resend && TEAM_EMAIL
      ? resend.emails.send({
        from: fromAs("TechBuddy Applications"),
        to: TEAM_EMAIL,
        subject: `New investment application: ${h.company ?? name}`,
        html: `
          <h2>New Application</h2>
          <p><strong>Name:</strong> ${h.name}</p>
          <p><strong>Email:</strong> ${h.email}</p>
          <p><strong>Company:</strong> ${h.company ?? "—"}</p>
          <p><strong>Stage:</strong> ${h.stage ?? "—"}</p>
          <p><strong>Investment type:</strong> ${h.investType ?? "—"}</p>
          <p><strong>Funding raised:</strong> ${h.funding ?? "—"}</p>
          <p><strong>URL:</strong> ${urlHtml}</p>
          <hr />
          <h3>Pitch</h3>
          <p>${h.pitch}</p>
        `,
      }).then(emailWasSent, () => false)
      : Promise.resolve(false),
  ]);

  // An application nobody receives must not be acknowledged as received.
  if (!stored && !alerted) return deliveryFailed();

  if (resend) {
    await resend.emails.send({
        from: fromAs("TechBuddy"),
        to: email,
        subject: "We received your investment application",
        html: `
          <p>Hi ${h.name},</p>
          <p>Thank you for applying to partner with TechBuddy Africa.</p>
          <p>We review every application personally and will get back to you within <strong>5 business days</strong>.</p>
          <p>What happens next:</p>
          <ol>
            <li>Our team reviews your pitch</li>
            <li>If there's a fit, we schedule a 30-minute discovery call</li>
            <li>We agree on terms and start building</li>
          </ol>
          <p>Questions? Reply to this email or WhatsApp us directly.</p>
          <p>— TechBuddy Africa Team</p>
        `,
      }).catch(() => null);
  }

  return NextResponse.json({ success: true });
}
