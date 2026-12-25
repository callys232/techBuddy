import { renderOgImage, renderToolOgImage } from "@/lib/og/render";
import { decodeAnswers } from "@/lib/toolShare";
import { resultHeadline } from "@/lib/toolAnswers";
import { TOOL_PAGES } from "@/content/toolPages";

/**
 * Link-preview image for a shared tool result. The headline is recomputed
 * from the answers in `r`, never taken from the URL as text, so nobody can
 * put their own words on an image served from our domain.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("tool") ?? "";
  const page = TOOL_PAGES[slug];
  if (!page) return new Response("Not found", { status: 404 });

  const headline = resultHeadline(slug, decodeAnswers(searchParams.get("r")));
  const image = headline
    ? renderOgImage({ eyebrow: `${page.name} · shared result`, title: headline.title, subtitle: headline.subtitle, badge: "Free to try" })
    : await renderToolOgImage(slug);

  image.headers.set("Cache-Control", "public, max-age=86400, s-maxage=604800, immutable");
  return image;
}
