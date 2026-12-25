import { ImageResponse } from "next/og";
import { SITE_HOST } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/** Shared 1200×630 PNG social card. Reddit, X, LinkedIn, Slack and WhatsApp
 *  don't render SVG og:images — the old /og-image.svg produced blank link
 *  previews everywhere a post was shared. */
export function renderOgImage({ eyebrow, title, subtitle, badge = "Free to use" }: { eyebrow: string; title: string; subtitle?: string; badge?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #060E1C 0%, #0D2150 100%)",
          color: "#F2F0EB",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#00E5C0" }}>
          {eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: title.length > 40 ? 64 : 80, fontWeight: 800, lineHeight: 1.05 }}>{title}</div>
          {subtitle && (
            <div style={{ display: "flex", fontSize: 32, lineHeight: 1.35, color: "#F2F0EBB3", maxWidth: 1000 }}>{subtitle}</div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: "#F2F0EB99" }}>
          <span>{SITE_HOST}</span>
          <span style={{ display: "flex", color: "#F5A623" }}>{badge}</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}

/** Builds the og image for one free tool from its FREE_TOOLS entry. */
export async function renderToolOgImage(slug: string) {
  const { FREE_TOOLS } = await import("@/mock/tools");
  const tool = FREE_TOOLS.find((t) => t.slug === slug);
  return renderOgImage({
    eyebrow: tool?.premium ? "Premium tool" : "Free tool",
    title: tool?.title ?? "Free tools for founders",
    subtitle: tool?.desc,
    badge: tool?.premium ? "Premium" : "Free to use",
  });
}
