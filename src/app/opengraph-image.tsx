import { renderOgImage, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/render";

export const alt = "TechBuddy — software that makes running your business easier";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    badge: "Free quote",
    eyebrow: "TechBuddy · Lagos to worldwide",
    title: "You run the business. We build the software that makes it easier.",
    subtitle: "Fixed price before we start · a demo every week · you own the code.",
  });
}
