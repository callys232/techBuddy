import Link from "next/link";
import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { ART_PALETTES, GeoArt, type ArtMotif, type ArtPalette } from "@/components/art/GeoArt";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";

type Action = { label: string; href: string } | { whatsapp: string; label?: string };

interface CtaBandProps {
  /** Eight words or fewer. */
  title: string;
  /** One short line, optional. */
  line?: string;
  primary: Action;
  secondary?: Action;
  palette?: ArtPalette;
  motif?: ArtMotif;
  /** Short caption printed on the illustration. */
  artLabel?: string;
  /** Drop the outer section padding when the band sits inside a section. */
  bare?: boolean;
}

/**
 * A colourful mid-page call to action: solid palette colour, a vector
 * pattern and an illustration, one line of copy and up to two buttons.
 */
export function CtaBand({ title, line, primary, secondary, palette = "electric", motif = "orbit", artLabel, bare = false }: CtaBandProps) {
  const p = ART_PALETTES[palette];
  const light = palette === "sun"; // the only palette with a light background
  const ink = light ? "#1A1206" : "#FFFFFF";
  const patternId = `cta-dots-${palette}-${motif}`;

  const band = (
    <div
      className="relative isolate overflow-hidden rounded-[24px] px-6 py-9 sm:px-10 sm:py-11"
      style={{ background: p.bg, color: ink }}
    >
      {/* Vector background: dot grid, two large arcs and a soft glow. */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" preserveAspectRatio="none">
        <defs>
          <pattern id={patternId} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.4" fill={ink} fillOpacity={light ? 0.16 : 0.13} />
          </pattern>
          <radialGradient id={`${patternId}-glow`} cx="85%" cy="10%" r="70%">
            <stop offset="0%" stopColor={p.a} stopOpacity="0.55" />
            <stop offset="100%" stopColor={p.a} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        <rect width="100%" height="100%" fill={`url(#${patternId}-glow)`} />
      </svg>
      <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -left-40 -bottom-48 -z-10 h-[420px] w-[420px] opacity-40">
        <circle cx="200" cy="200" r="190" fill="none" stroke={p.b} strokeWidth="2" strokeDasharray="4 10" />
        <circle cx="200" cy="200" r="140" fill="none" stroke={p.a} strokeWidth="2" />
      </svg>

      <div className="grid items-center gap-7 sm:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <h2 className="font-display text-[length:clamp(1.6rem,4.6vw,2.4rem)] font-extrabold leading-[1.08] tracking-tight">
            {title}
          </h2>
          {line && (
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed" style={{ color: ink, opacity: 0.78 }}>
              {line}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <BandButton action={primary} solid ink={ink} bg={p.bg} />
            {secondary && <BandButton action={secondary} ink={ink} bg={p.bg} />}
          </div>
        </div>
        <GeoArt
          motif={motif}
          palette={palette}
          label={artLabel}
          animate
          className="art-frame order-first h-28 w-full shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] ring-1 ring-white/10 sm:order-none sm:h-44 sm:w-60 lg:h-48 lg:w-72"
        />
      </div>
    </div>
  );

  if (bare) return band;
  return (
    <section className="py-10 sm:py-14">
      <div className="shell">{band}</div>
    </section>
  );
}

function BandButton({ action, solid = false, ink, bg }: { action: Action; solid?: boolean; ink: string; bg: string }) {
  const cls = "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-transform active:scale-[0.97]";
  const style = solid
    ? { background: ink, color: bg }
    : { border: `1.5px solid ${ink}40`, color: ink };

  if ("whatsapp" in action) {
    return (
      <a
        href={`https://wa.me/${WA}?text=${encodeURIComponent(action.whatsapp)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        style={style}
      >
        <IconBrandWhatsapp size={17} /> {action.label ?? "WhatsApp us"}
      </a>
    );
  }
  return (
    <Link href={action.href} className={cls} style={style}>
      {action.label} {solid && <IconArrowRight size={16} />}
    </Link>
  );
}
