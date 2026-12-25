import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { quoteSchema } from "@/lib/validations/quote";
import { storeRow, emailWasSent, deliveryFailed, badRequest } from "@/lib/leads";
import { sendQuoteAlertToTeam, sendQuoteConfirmationToUser } from "@/lib/email/send";
import { estimateQuotePrice } from "@/mock/quote";
import { formatPriceRange } from "@/mock/templates";

export async function POST(req: Request) {
  const allowed = await checkRateLimit("quote", getClientIp(req), 5);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests — try again in a minute." }, { status: 429 });
  }

  const parsed = quoteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error);
  const data = parsed.data;

  const estimatedRange = formatPriceRange(estimateQuotePrice(data.template ?? "", data.features));

  const [stored, alert] = await Promise.all([
    storeRow("quote_requests", {
      name: data.name,
      email: data.email,
      whatsapp: data.whatsapp,
      company: data.company ?? null,
      pain_points: data.pains,
      template_id: data.template ?? null,
      budget_range: data.budget,
      timeline: data.timeline,
      features: data.features,
      contact_method: data.contactMethod,
      source: data.source ?? null,
      attribution: data.attribution ?? null,
    }),
    sendQuoteAlertToTeam({ ...data, pains: data.pains, estimatedRange }).then(emailWasSent, () => false),
  ]);

  // Only confirm to the visitor once the request has reached us somewhere.
  if (!stored && !alert) return deliveryFailed();
  await sendQuoteConfirmationToUser(data.name, data.email).catch(() => null);

  return NextResponse.json({ ok: true });
}
