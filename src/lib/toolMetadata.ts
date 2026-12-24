import type { Metadata } from "next";
import { decodeAnswers } from "@/lib/toolShare";
import { resultHeadline } from "@/lib/toolAnswers";

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * Metadata for a tool page. When the URL carries a shared result (`?r=`),
 * the title and link-preview image describe that result instead.
 */
export function toolMetadata(slug: string, base: Metadata, sp: SearchParams = {}): Metadata {
  const r = typeof sp.r === "string" ? sp.r : undefined;
  const headline = r ? resultHeadline(slug, decodeAnswers(r)) : null;
  const canonical = { alternates: { canonical: `/tools/${slug}` } };
  if (!headline || !r) {
    // Default card (the route falls back to the standard tool card). Tools
    // that still ship an opengraph-image file override this automatically.
    const image = `/api/og/result?tool=${slug}`;
    return { ...base, ...canonical, openGraph: { images: [{ url: image, width: 1200, height: 630 }], ...(base.openGraph ?? {}) } };
  }

  const image = `/api/og/result?tool=${slug}&r=${r}`;
  return {
    ...base,
    ...canonical,
    // Shared results are copies of the tool page — keep them out of search.
    robots: { index: false, follow: true },
    openGraph: { ...(base.openGraph ?? {}), title: headline.title, description: headline.subtitle, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: headline.title, description: headline.subtitle, images: [image] },
  };
}
