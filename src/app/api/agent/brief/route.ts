import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { createServerClient } from "@/lib/supabase/client";
import { getResendClient } from "@/lib/email/resend";
import { escapeHtml } from "@/lib/html";

const FROM = process.env.EMAIL_FROM ?? "TechBuddy <noreply@techbuddy.ng>";
const TEAM_EMAIL = process.env.TEAM_EMAIL ?? "team@techbuddy.ng";

const str = (max: number) => z.string().trim().max(max);
const list = z.array(str(200)).max(12).default([]);

/* The scope the assistant produced, plus who to send it back to. At least one
   way to reach the visitor is required: that's the whole point of sending. */
const schema = z
  .object({
    name: str(120).min(2, "Please add your name."),
    email: z.union([z.literal(""), z.string().trim().email("That email doesn't look right.").max(200)]).default(""),
    phone: z.union([z.literal(""), z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, "That number doesn't look right.")]).default(""),
    scope: z.object({
      businessNeed: str(500),
      targetUser: str(500).default(""),
      coreFeature: str(500).default(""),
      recommendedServices: list,
      phase1: list,
      phase2: list,
      estimatedRange: z.object({ min: z.number().nonnegative(), max: z.number().nonnegative() }),
      timeline: str(100).default(""),
      africanContextNotes: str(800).default(""),
    }),
    /** The visitor's own messages, for context. */
    notes: z.array(str(1000)).max(15).default([]),
  })
  .refine((d) => d.email || d.phone, { message: "Add an email or WhatsApp number so we can reply.", path: ["email"] });

const ngn = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

export async function POST(req: Request) {
  const allowed = await checkRateLimit("agent-brief", getClientIp(req), 4);
  if (!allowed) return NextResponse.json({ error: "Too many sends in a row. Try again in a minute." }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });
  }
  const { name, email, phone, scope, notes } = parsed.data;

  const lines = [
    `Business need: ${scope.businessNeed}`,
    scope.targetUser && `Target user: ${scope.targetUser}`,
    scope.coreFeature && `Core feature: ${scope.coreFeature}`,
    scope.recommendedServices.length && `Services: ${scope.recommendedServices.join(", ")}`,
    scope.phase1.length && `Phase 1: ${scope.phase1.join("; ")}`,
    scope.phase2.length && `Phase 2: ${scope.phase2.join("; ")}`,
    `Estimate: ${ngn(scope.estimatedRange.min)} – ${ngn(scope.estimatedRange.max)}`,
    scope.timeline && `Timeline: ${scope.timeline}`,
    scope.africanContextNotes && `Notes: ${scope.africanContextNotes}`,
    phone && `WhatsApp/phone: ${phone}`,
    notes.length && `\nWhat they told the assistant:\n- ${notes.join("\n- ")}`,
  ].filter(Boolean).join("\n");

  let stored = false;
  let emailed = false;

  try {
    const supabase = createServerClient();
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email: email || `(no email, phone ${phone})`,
      department: "sales",
      message: `[AI scoping assistant]\n${lines}`.slice(0, 6000),
    });
    stored = !error;
    if (error) console.error("[agent/brief] store failed", error.message);
  } catch (err) {
    console.error("[agent/brief] store unavailable", err instanceof Error ? err.message : err);
  }

  const resend = getResendClient();
  if (resend) {
    const waLink = phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : "";
    const result = await resend.emails
      .send({
        from: FROM,
        to: TEAM_EMAIL,
        ...(email ? { replyTo: email } : {}),
        subject: `New project scope from ${name} (AI assistant)`,
        html: `
          <h2 style="font-family:sans-serif">New scope from the website assistant</h2>
          <p style="font-family:sans-serif"><strong>${escapeHtml(name)}</strong><br/>
          ${email ? `Email: <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a><br/>` : ""}
          ${phone ? `WhatsApp: <a href="${escapeHtml(waLink)}">${escapeHtml(phone)}</a>` : ""}</p>
          <pre style="font-family:sans-serif;white-space:pre-wrap;background:#f4f6fb;padding:14px;border-radius:8px">${escapeHtml(lines)}</pre>`,
      })
      .catch((err: unknown) => ({ error: err }));
    emailed = !("error" in result && result.error);
    if (!emailed) console.error("[agent/brief] email failed");
  }

  if (!stored && !emailed) {
    return NextResponse.json(
      { error: "We couldn't send this right now. Tap WhatsApp to send it straight to the team." },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
