import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";

/** The public contact address as a mail link, or, until one is configured,
 *  a link to the contact page. Never a hard-coded address on a domain we
 *  don't control. */
export function ContactEmail({ className = "text-[var(--ink)] font-semibold hover:underline" }: { className?: string }) {
  if (CONTACT_EMAIL) return <a href={`mailto:${CONTACT_EMAIL}`} className={className}>{CONTACT_EMAIL}</a>;
  return <Link href="/contact" className={className}>our contact page</Link>;
}
