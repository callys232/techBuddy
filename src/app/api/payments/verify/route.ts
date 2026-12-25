import { NextResponse, type NextRequest } from "next/server";
import { getResendClient } from "@/lib/email/resend";
import { escapeHtml } from "@/lib/html";
import { SITE_URL, waHref } from "@/lib/site";
import { TEAM_EMAIL, fromAs } from "@/lib/email/config";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY ?? "";
const BASE_URL = SITE_URL;

export async function GET(req: NextRequest) {
  const reference =
    req.nextUrl.searchParams.get("reference") ??
    req.nextUrl.searchParams.get("trxref");

  if (!reference) {
    return NextResponse.redirect(`${BASE_URL}/templates?error=missing_ref`);
  }

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
    },
  );
  const data = await res.json();

  if (!data.status || data.data?.status !== "success") {
    return NextResponse.redirect(`${BASE_URL}/templates?error=payment_failed`);
  }

  const { email, metadata } = data.data;
  const rawTemplateName: string = metadata?.template_name ?? "your template";
  const templateName = escapeHtml(rawTemplateName);
  const buyerName = escapeHtml(metadata?.buyer_name ?? "there");

  const resend = getResendClient();
  if (resend) {
    await Promise.all([
      resend.emails.send({
        from: fromAs("TechBuddy"),
        to: email,
        subject: `🎉 Your ${templateName} template is ready`,
        html: `
          <p>Hi ${buyerName},</p>
          <p>Thanks for purchasing <strong>${templateName}</strong>!</p>
          <p>Our team will send your GitHub repository access invite to this email within 1 hour.</p>
          <p>In the meantime, feel free to <a href="${waHref().startsWith("/") ? SITE_URL + waHref() : waHref()}">WhatsApp us</a> if you have any questions.</p>
          <p>— TechBuddy Team</p>
        `,
      }),
      resend.emails.send({
        from: fromAs("TechBuddy Payments"),
        to: TEAM_EMAIL,
        subject: `New template purchase: ${templateName}`,
        html: `
          <p><strong>${buyerName}</strong> (${email}) just purchased <strong>${templateName}</strong>.</p>
          <p>Reference: ${reference}</p>
          <p>Action: send GitHub repo access invite to ${email}</p>
        `,
      }),
    ]).catch(() => null);
  }

  return NextResponse.redirect(
    `${BASE_URL}/templates/success?name=${encodeURIComponent(rawTemplateName)}&email=${encodeURIComponent(email)}`,
  );
}
