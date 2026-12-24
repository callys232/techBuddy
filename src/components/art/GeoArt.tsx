/**
 * GeoArt — TechBuddy's flat geometric illustration set.
 *
 * Bold shapes in saturated colour pairs on a deep ground. Each composition
 * loosely hints at its topic (an idea stack, chat bubbles, a payment card…)
 * without trying to be literal. Pure SVG: no images to load, crisp at any
 * size, and identical in light and dark mode on purpose (they are "prints").
 */

export const ART_PALETTES = {
  electric: { bg: "#0A1158", a: "#2B4BFF", b: "#00F0A0" },
  jam: { bg: "#3D0820", a: "#FF3D8B", b: "#FF9F43" },
  sun: { bg: "#FFC21A", a: "#FF5A1F", b: "#1A1206" },
  forest: { bg: "#052A18", a: "#18E07A", b: "#C6FF4D" },
  violet: { bg: "#1E0E47", a: "#8B5CFF", b: "#FFD23F" },
  sky: { bg: "#03253A", a: "#38BDF8", b: "#FF6FB5" },
} as const;

export type ArtPalette = keyof typeof ART_PALETTES;

export const ART_MOTIFS = [
  "stack",
  "chat",
  "pay",
  "rescue",
  "automate",
  "growth",
  "quarters",
  "orbit",
] as const;

export type ArtMotif = (typeof ART_MOTIFS)[number];

interface GeoArtProps {
  motif: ArtMotif;
  palette: ArtPalette;
  className?: string;
  /** Adds slow drift to one shape. Off for dense grids. */
  animate?: boolean;
  /** Leave as tile (filled ground) or "bare" to float shapes over the page. */
  variant?: "tile" | "bare";
}

export function GeoArt({ motif, palette, className = "", animate = false, variant = "tile" }: GeoArtProps) {
  const p = ART_PALETTES[palette];
  const drift = animate ? "geo-drift" : undefined;
  const ground = p.bg;

  return (
    <svg
      viewBox="0 0 200 140"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      {variant === "tile" && <rect width="200" height="140" fill={ground} />}
      {MOTIFS[motif](p, drift, ground)}
    </svg>
  );
}

type P = (typeof ART_PALETTES)[ArtPalette];
type Draw = (p: P, drift: string | undefined, ground: string) => React.ReactNode;

const MOTIFS: Record<ArtMotif, Draw> = {
  /* An idea taking shape: stepped bars build up toward a big circle. */
  stack: (p, drift) => (
    <>
      <circle className={drift} cx="142" cy="58" r="40" fill={p.b} />
      <rect x="24" y="96" width="132" height="18" rx="9" fill={p.a} />
      <rect x="44" y="72" width="96" height="18" rx="9" fill={p.a} opacity="0.85" />
      <rect x="64" y="48" width="60" height="18" rx="9" fill={p.a} opacity="0.7" />
      <circle cx="40" cy="36" r="8" fill={p.b} />
    </>
  ),

  /* Two speech bubbles in conversation, with typing dots. */
  chat: (p, drift) => (
    <>
      <path d="M22 26h96a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14H52l-18 16V84H22a14 14 0 0 1-14-14V40a14 14 0 0 1 14-14z" fill={p.a} />
      <g className={drift}>
        <path d="M100 66h74a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14h-6v14l-16-14h-52a14 14 0 0 1-14-14V80a14 14 0 0 1 14-14z" fill={p.b} />
      </g>
      <circle cx="44" cy="55" r="6" fill={p.bg} />
      <circle cx="64" cy="55" r="6" fill={p.bg} />
      <circle cx="84" cy="55" r="6" fill={p.bg} />
    </>
  ),

  /* A tilted card and two coins. */
  pay: (p, drift) => (
    <>
      <g transform="rotate(-14 90 72)">
        <rect x="26" y="34" width="120" height="76" rx="12" fill={p.a} />
        <rect x="26" y="52" width="120" height="14" fill={p.bg} opacity="0.55" />
        <rect x="40" y="82" width="34" height="10" rx="5" fill={p.bg} opacity="0.4" />
      </g>
      <circle className={drift} cx="156" cy="92" r="26" fill={p.b} />
      <circle cx="156" cy="92" r="14" fill="none" stroke={p.bg} strokeWidth="5" opacity="0.5" />
      <circle cx="168" cy="38" r="12" fill={p.b} opacity="0.8" />
    </>
  ),

  /* A broken ring being put back together. */
  rescue: (p, drift) => (
    <>
      <path d="M100 22a48 48 0 1 1-46 34" fill="none" stroke={p.a} strokeWidth="20" strokeLinecap="round" />
      <g className={drift}>
        <rect x="30" y="24" width="30" height="30" rx="6" fill={p.b} transform="rotate(18 45 39)" />
      </g>
      <rect x="92" y="56" width="16" height="44" rx="4" fill={p.b} />
      <rect x="78" y="70" width="44" height="16" rx="4" fill={p.b} />
    </>
  ),

  /* Interlocking cogs reduced to circles and teeth. */
  automate: (p, drift) => {
    const teeth = (cx: number, cy: number, r: number, n: number, fill: string) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 360;
        return <rect key={i} x={cx - 6} y={cy - r - 10} width="12" height="16" rx="3" fill={fill} transform={`rotate(${a} ${cx} ${cy})`} />;
      });
    return (
      <>
        <g>
          {teeth(76, 72, 34, 8, p.a)}
          <circle cx="76" cy="72" r="36" fill={p.a} />
          <circle cx="76" cy="72" r="13" fill={p.bg} />
        </g>
        <g className={drift}>
          {teeth(146, 52, 20, 6, p.b)}
          <circle cx="146" cy="52" r="22" fill={p.b} />
          <circle cx="146" cy="52" r="8" fill={p.bg} />
        </g>
        <rect x="128" y="102" width="52" height="14" rx="7" fill={p.b} opacity="0.75" />
      </>
    );
  },

  /* Rising steps with a quarter-circle sun. */
  growth: (p, drift) => (
    <>
      <path className={drift} d="M200 0v76A76 76 0 0 1 124 0z" fill={p.b} />
      <rect x="20" y="96" width="34" height="34" rx="4" fill={p.a} opacity="0.6" />
      <rect x="62" y="74" width="34" height="56" rx="4" fill={p.a} opacity="0.75" />
      <rect x="104" y="50" width="34" height="80" rx="4" fill={p.a} opacity="0.9" />
      <rect x="146" y="26" width="34" height="104" rx="4" fill={p.a} />
    </>
  ),

  /* A 2×2 of quarter circles — the "everything else" pattern. */
  quarters: (p, drift) => (
    <>
      <path d="M30 70V10a60 60 0 0 1 60 60z" fill={p.a} />
      <path className={drift} d="M170 10v60a60 60 0 0 1-60-60z" fill={p.b} />
      <path d="M30 130V70a60 60 0 0 1 60 60z" fill={p.b} />
      <path d="M110 70a60 60 0 0 1 60 60h-60z" fill={p.a} />
    </>
  ),

  /* A planet, its orbit, and a moon. */
  orbit: (p, drift) => (
    <>
      <ellipse cx="100" cy="72" rx="84" ry="30" fill="none" stroke={p.a} strokeWidth="6" opacity="0.6" transform="rotate(-16 100 72)" />
      <circle cx="100" cy="72" r="34" fill={p.a} />
      <circle className={drift} cx="168" cy="44" r="12" fill={p.b} />
      <circle cx="34" cy="104" r="6" fill={p.b} />
    </>
  ),
};

/** Fixed art for each "Sound familiar?" situation and each service. */
export const SITUATION_ART: Record<string, { motif: ArtMotif; palette: ArtPalette }> = {
  idea: { motif: "stack", palette: "electric" },
  manual: { motif: "chat", palette: "forest" },
  payments: { motif: "pay", palette: "violet" },
  rescue: { motif: "rescue", palette: "jam" },
  automate: { motif: "automate", palette: "sky" },
  growth: { motif: "growth", palette: "sun" },
};

/** A row of small art tiles — used under centred page headers where a
 *  corner composition would collide with the heading. */
export function ArtStrip({ className = "" }: { className?: string }) {
  const tiles: { motif: ArtMotif; palette: ArtPalette }[] = [
    { motif: "stack", palette: "electric" },
    { motif: "chat", palette: "forest" },
    { motif: "pay", palette: "violet" },
    { motif: "rescue", palette: "jam" },
    { motif: "automate", palette: "sky" },
    { motif: "growth", palette: "sun" },
  ];
  return (
    <div className={`grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6 ${className}`} aria-hidden>
      {tiles.map((t, i) => (
        <GeoArt
          key={t.motif}
          motif={t.motif}
          palette={t.palette}
          animate={i % 2 === 0}
          className="art-frame aspect-[16/10] w-full"
        />
      ))}
    </div>
  );
}

/** Card hue that matches each palette, for washes and glows. */
export const PALETTE_TINT: Record<ArtPalette, string> = {
  electric: "#5B7CFF",
  jam: "#FF3D8B",
  sun: "#FF9F1A",
  forest: "#18E07A",
  violet: "#8B5CFF",
  sky: "#38BDF8",
};
