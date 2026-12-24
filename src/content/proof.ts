/**
 * ─────────────────────────────────────────────────────────────────────────
 *  REAL PROOF — fill these in and the site shows them automatically.
 * ─────────────────────────────────────────────────────────────────────────
 * Everything here renders only when it's filled in, so the site never shows
 * a placeholder. Only add things that are true and that you can back up:
 * a Redditor will check.
 *
 *  FOUNDER       → "Who you'll work with" on the homepage and About page.
 *                  Put the photo in /public (e.g. /public/founder.jpg).
 *  TESTIMONIALS  → quote cards on the homepage. Real clients only, with
 *                  their permission to use their name.
 *  PROOF_STATS   → a small row of numbers on the homepage. Only numbers you
 *                  can source (e.g. "12 projects delivered since 2023").
 *
 *  Real projects go in src/mock/portfolio.ts with `illustrative: false` and
 *  a real screenshot path in `image` — they then show as "Client project".
 */

export interface Founder {
  name: string;
  role: string;
  /** Path under /public, e.g. "/founder.jpg". Square, at least 400×400. */
  photo: string;
  /** 2–4 sentences in your own voice: why you do this, what you care about. */
  note: string;
  linkedin?: string;
  x?: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  /** Optional link to the live product or the person's profile. */
  href?: string;
}

export interface ProofStat {
  value: string;
  label: string;
}

export const FOUNDER: Founder | null = null;

export const TESTIMONIALS: Testimonial[] = [];

export const PROOF_STATS: ProofStat[] = [];
