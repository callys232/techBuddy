import { ART_PALETTES, type ArtPalette } from "@/components/art/GeoArt";

/** Grid + glow behind a page's opening section, plus an optional corner
 *  composition of bold shapes. The parent section needs
 *  `relative isolate overflow-hidden` so this sits behind the content. */
export function HeroTexture({ shapes }: { shapes?: ArtPalette }) {
  const p = shapes ? ART_PALETTES[shapes] : null;
  return (
    <>
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <div aria-hidden className="glow-orb -left-32 -top-40 -z-10 h-[440px] w-[440px] opacity-50" />
      {p && (
        <svg
          aria-hidden
          viewBox="0 0 360 360"
          className="pointer-events-none absolute -right-32 -top-4 -z-10 h-[240px] w-[240px] opacity-30 sm:opacity-50 md:-right-20 md:top-20 md:h-[300px] md:w-[300px] lg:-right-16 lg:opacity-90 xl:-right-6"
        >
          <path d="M360 40v280H80A280 280 0 0 1 360 40z" fill={p.a} />
          <circle className="geo-drift" cx="140" cy="120" r="44" fill={shapes === "sun" ? p.a : p.b} />
          <rect x="210" y="10" width="36" height="140" rx="18" fill={shapes === "sun" ? "#FFC21A" : "#FFD23F"} transform="rotate(32 228 80)" />
          <circle cx="70" cy="300" r="12" fill={shapes === "sun" ? p.a : p.b} />
        </svg>
      )}
    </>
  );
}
