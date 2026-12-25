import { NextResponse } from "next/server";
import { storeRow, emailWasSent, deliveryFailed } from "@/lib/leads";
import { getResendClient } from "@/lib/email/resend";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { escapeHtml, safeHref } from "@/lib/html";
import { validateEmail } from "@/lib/validate";
import { TEAM_EMAIL, fromAs } from "@/lib/email/config";


export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const { name, email, url, auditTypes, category } = body ?? {};

  if (!name || !email || !url) {
    return NextResponse.json(
      { error: "name, email and url are required" },
      { status: 400 },
    );
  }

  if (validateEmail(String(email)) || !safeHref(url)) {
    return NextResponse.json({ error: "A valid email and http(s) URL are required" }, { status: 400 });
  }

  const allowed = await checkRateLimit("audit-request", getClientIp(req), 3);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests — try again in a minute." }, { status: 429 });
  }

  const n = escapeHtml(name);
  const e = escapeHtml(email);
  const u = escapeHtml(url);
  const types: string[] = Array.isArray(auditTypes) ? auditTypes.map(escapeHtml).slice(0, 20) : [];
  const resend = getResendClient();

  /* Column is website_url in the migration schema */
  const [stored, alerted] = await Promise.all([
    storeRow("audit_requests", {
      name,
      email,
      website_url: url,
      audit_types: auditTypes ?? [],
      category: category ?? null,
    }),
    resend && TEAM_EMAIL
      ? resend.emails.send({
          from: fromAs("TechBuddy Audits"),
          to: TEAM_EMAIL,
          subject: `New audit request from ${String(name).slice(0, 80)}`,
          html: `
          <p><strong>${n}</strong> (${e}) requested an audit for: <a href="${u}">${u}</a></p>
          <p>Audit types: ${types.join(", ")}</p>
          <p>Respond within 48 hours.</p>
        `,
        }).then(emailWasSent, () => false)
      : Promise.resolve(false),
  ]);

  // Don't promise a review that nobody will ever see.
  if (!stored && !alerted) return deliveryFailed();

  if (resend) {
    await resend.emails.send({
      from: fromAs("TechBuddy"),
      to: email,
      subject: "Your free tech audit request — we're on it",
      html: `
          <p>Hi ${n},</p>
          <p>We received your audit request for <strong>${u}</strong>.</p>
          <p>Our engineers will review the following:</p>
          <ul>${types.map((t) => `<li>${t}</li>`).join("")}</ul>
          <p>Expect your audit report within <strong>48 hours</strong>.</p>
          <p>— TechBuddy Team</p>
        `,
    }).catch(() => null);
  }

  return NextResponse.json({ success: true });
}
