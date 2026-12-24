import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/render";

export const alt = "Free tools for founders and small businesses";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    eyebrow: "Free tools",
    title: "20 free tools for founders",
    subtitle: "Estimate costs and timelines, generate invoices and QR codes, scan a repo's health — free to use.",
  });
}
