/**
 * Who emails come from and where team alerts go. Both must be set in the
 * environment: falling back to addresses on a domain we don't control sent
 * alerts to someone else's mail server.
 *
 * EMAIL_FROM must use a domain verified in Resend. Until it's set, Resend's
 * shared test sender is used, which only delivers to the Resend account owner.
 */
export const EMAIL_FROM = process.env.EMAIL_FROM || "TechBuddy <onboarding@resend.dev>";

/** Team inbox for new leads and alerts; empty means "don't send team alerts". */
export const TEAM_EMAIL = (process.env.TEAM_EMAIL ?? "").trim();

/** A sender name with the configured address, e.g. "TechBuddy Audits <…>". */
export function fromAs(name: string): string {
  const address = EMAIL_FROM.match(/<([^>]+)>/)?.[1] ?? EMAIL_FROM;
  return `${name} <${address}>`;
}
