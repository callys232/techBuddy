import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/client";
import { getResendClient } from "@/lib/email/resend";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { escapeHtml, safeHref } from "@/lib/html";
import { validateEmail } from "@/lib/validate";

const TEAM_EMAIL = process.env.TEAM_EMAIL ?? "team@techbuddy.ng";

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

  /* Column is website_url in the migration schema */
  try {
    const supabase = createServerClient();
    await supabase
      .from("audit_requests")
      .insert({
        name,
        email,
        website_url: url,
        audit_types: auditTypes ?? [],
        category: category ?? null,
      });
  } catch {
    // Supabase not configured yet, or insert failed — non-fatal, emails still send below
  }

  const n = escapeHtml(name);
  const e = escapeHtml(email);
  const u = escapeHtml(url);
  const types: string[] = Array.isArray(auditTypes) ? auditTypes.map(escapeHtml).slice(0, 20) : [];

  const resend = getResendClient();
  if (resend) {
    await Promise.all([
      resend.emails.send({
        from: "TechBuddy <noreply@techbuddy.ng>",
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
      }),
      resend.emails.send({
        from: "TechBuddy Audits <noreply@techbuddy.ng>",
        to: TEAM_EMAIL,
        subject: `New audit request from ${String(name).slice(0, 80)}`,
        html: `
          <p><strong>${n}</strong> (${e}) requested an audit for: <a href="${u}">${u}</a></p>
          <p>Audit types: ${types.join(", ")}</p>
          <p>Respond within 48 hours.</p>
        `,
      }),
    ]).catch(() => null);
  }

  return NextResponse.json({ success: true });
}
