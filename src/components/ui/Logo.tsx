/* TechBuddy logo mark — cropped from public/logo.png (the real uploaded
   asset, transparent PNG) to its actual content bounds so it sizes cleanly
   at navbar/footer scale. See public/logo-mark.png for the crop.
*/

import Image from "next/image";

interface Props {
  size?:      "sm" | "md" | "lg";
  className?: string;
}

const SIZE: Record<NonNullable<Props["size"]>, string> = {
  sm: "h-5",
  md: "h-7",
  lg: "h-9",
};

/* Displayed height in px for each size. Giving next/image the real display
   size (not the 1600×577 source) makes it serve a ~100px file, not a 3840px one. */
const HEIGHT_PX: Record<NonNullable<Props["size"]>, number> = { sm: 20, md: 28, lg: 36 };
const RATIO = 1600 / 577;

export function CatalystTechLogo({ size = "md", className = "" }: Props) {
  return (
    <Image
      src="/logo-mark.png"
      alt="TechBuddy"
      width={Math.round(HEIGHT_PX[size] * RATIO)}
      height={HEIGHT_PX[size]}
      priority
      className={["w-auto select-none", SIZE[size], className].join(" ")}
    />
  );
}
