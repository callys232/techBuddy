import Link from "next/link";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { GeoArt, type ArtMotif, type ArtPalette } from "@/components/art/GeoArt";

interface Action {
  label: string;
  href: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  lead: React.ReactNode;
  primary?: Action;
  secondary?: Action;
  /** Up to three short reassurances shown under the buttons. */
  points?: string[];
  /** Optional right-hand panel on large screens (stacks under on phones). */
  aside?: React.ReactNode;
  /** Geometric artwork shown on the right when there is no aside. */
  art?: { motif: ArtMotif; palette: ArtPalette; label?: string };
}

/** The standard page opening: phone-first, left-aligned, one clear action. */
export function PageHero({ eyebrow, title, lead, primary, secondary, points, aside: asideProp, art }: PageHeroProps) {
  const aside =
    asideProp ??
    (art ? (
      <div className="hidden lg:block">
        <GeoArt motif={art.motif} palette={art.palette} label={art.label} animate className="art-frame aspect-[10/7] w-full shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)]" />
      </div>
    ) : undefined);
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-20 lg:pt-40">
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <div aria-hidden className="glow-orb -left-32 -top-40 -z-10 h-[440px] w-[440px] opacity-50" />
      <div className={`shell relative ${aside ? "grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:items-center" : ""}`}>
        <div className="max-w-2xl">
          <p className="eyebrow mb-5">{eyebrow}</p>
          <h1 className="h-display">{title}</h1>
          <p className="lead mt-5">{lead}</p>

          {(primary || secondary) && (
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              {primary && (
                <Link href={primary.href} className="btn-primary h-12 px-7 text-[15px] sm:text-[14px]">
                  {primary.label} <IconArrowRight size={15} />
                </Link>
              )}
              {secondary && (
                <Link href={secondary.href} className="btn-ghost h-12 px-7 text-[15px] sm:text-[14px]">
                  {secondary.label}
                </Link>
              )}
            </div>
          )}

          {points && points.length > 0 && (
            <ul className="mt-7 flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-2.5">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[14px] sm:text-[13px] text-[var(--ink-muted)]">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
                    <IconCheck size={10} stroke={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          )}
        </div>
        {aside}
      </div>
    </section>
  );
}
