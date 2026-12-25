/**
 * Site-wide contact details and address, in one place.
 *
 * Nothing here may fall back to a domain or number we don't control: an
 * earlier version fell back to techbuddy.ng (another company's site) and a
 * placeholder WhatsApp number, so unset settings silently sent visitors,
 * search engines and payment returns elsewhere.
 */

/* Vercel provides the production address automatically (the custom domain
 * once one is attached, otherwise the .vercel.app one). NEXT_PUBLIC_SITE_URL
 * overrides it when set. */
const vercelHost =
  process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

/* The placeholder that used to be the fallback is treated as "not set". */
const rawWhatsapp = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
export const WHATSAPP_NUMBER = rawWhatsapp.length >= 10 && rawWhatsapp !== "2348000000000" ? rawWhatsapp : "";
export const HAS_WHATSAPP = WHATSAPP_NUMBER !== "";

/** A WhatsApp chat link with an optional pre-filled message. Without a real
 *  number it points to the contact page, never to a made-up number. */
export function waHref(text?: string): string {
  if (!HAS_WHATSAPP) return "/contact";
  return `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Public inbox shown on the site (privacy, legal and general contact). */
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();
