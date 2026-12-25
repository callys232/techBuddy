import { render } from "@react-email/components";
import { getResendClient } from "@/lib/email/resend";
import { QuoteAlert } from "./templates/QuoteAlert";
import { QuoteConfirmation } from "./templates/QuoteConfirmation";
import { ContactAlert } from "./templates/ContactAlert";
import { EMAIL_FROM, TEAM_EMAIL } from "@/lib/email/config";

/* Must be a domain verified in Resend. Every other route sends from
 * the same domain; this file used another, so quote/contact emails
 * were rejected whenever only one domain was verified (and the callers
 * swallow the error, so it failed silently). */
const FROM = EMAIL_FROM;

export async function sendQuoteAlertToTeam(
  data: Parameters<typeof QuoteAlert>[0],
) {
  const resend = getResendClient();
  if (!resend || !TEAM_EMAIL) {
    return null;
  }

  const html = await render(QuoteAlert(data));
  return resend.emails.send({
    from: FROM,
    to: TEAM_EMAIL,
    subject: `New quote from ${data.name} (${data.company ?? data.email})`,
    html,
  });
}

export async function sendQuoteConfirmationToUser(name: string, email: string) {
  const resend = getResendClient();
  if (!resend) {
    return null;
  }

  const html = await render(QuoteConfirmation({ name }));
  return resend.emails.send({
    from: FROM,
    to: email,
    subject: "We got your quote request — expect a reply within 24 hours",
    html,
  });
}

export async function sendContactAlertToTeam(
  data: Parameters<typeof ContactAlert>[0],
) {
  const resend = getResendClient();
  if (!resend || !TEAM_EMAIL) {
    return null;
  }

  const html = await render(ContactAlert(data));
  return resend.emails.send({
    from: FROM,
    to: TEAM_EMAIL,
    subject: `Contact message from ${data.name} — ${data.department}`,
    html,
  });
}
