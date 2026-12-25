import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { contactSchema } from "@/lib/validations/contact";
import { sendContactAlertToTeam } from "@/lib/email/send";
import { storeRow, emailWasSent, deliveryFailed, badRequest } from "@/lib/leads";

export async function POST(req: Request) {
  const allowed = await checkRateLimit("contact", getClientIp(req), 5);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests — try again in a minute." }, { status: 429 });
  }

  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error);
  const data = parsed.data;

  // Either one reaching a person counts; neither means the message is lost.
  const [stored, emailed] = await Promise.all([
    storeRow("contact_messages", data),
    sendContactAlertToTeam(data).then(emailWasSent, () => false),
  ]);
  if (!stored && !emailed) return deliveryFailed();

  return NextResponse.json({ ok: true });
}
