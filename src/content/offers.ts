/**
 * The low-risk entry offer, shown on the homepage and the Pricing page.
 *
 * ⚠️ CONFIRM BEFORE LAUNCH: the price and terms below are a starting point.
 * Change them here and every place that shows the offer updates.
 */
export const SCOPING_WEEK = {
  name: "Scoping Week",
  price: "₦150,000",
  priceNgn: 150_000,
  duration: "5 working days",
  /** Shown as the headline promise of the offer. */
  credit: "Credited in full if you go ahead with the build",
  deliverables: [
    "A written scope: every screen, feature and integration, in plain English",
    "A clickable prototype of the main user journey",
    "A fixed price and milestone plan for the full build",
    "A technical plan you own: take it to any developer if you like",
  ],
  /** Prefills the contact form when the visitor clicks "Book a Scoping Week". */
  contactHref: "/contact?topic=scoping-week#message",
} as const;
