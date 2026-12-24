/**
 * A designed cover for cards that don't have a real image yet (concept
 * projects, blog posts). Colour is picked from the suite palette by hashing
 * the title, so each card is distinct but stable between renders.
 * Swap in a real screenshot by passing `image` to the card instead.
 */

const SUITES = 8;

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function hasRealImage(src?: string | null): src is string {
  return Boolean(src) && src !== "/placeholder.png";
}

export function GeneratedCover({
  title,
  label,
  className = "",
}: {
  title: string;
  label?: string;
  className?: string;
}) {
  const tint = `var(--suite-${(hash(title) % SUITES) + 1})`;
  const initials = title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <div
      aria-hidden
      className={`@container relative h-full w-full overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, color-mix(in srgb, ${tint} 22%, var(--surface)) 0%, color-mix(in srgb, ${tint} 6%, var(--surface)) 100%)`,
      }}
    >
      {/* Fine grid — reads as "product / blueprint" without pretending to be a screenshot */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `linear-gradient(color-mix(in srgb, ${tint} 25%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, ${tint} 25%, transparent) 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 80% 80% at 70% 30%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 70% 30%, black 20%, transparent 75%)",
        }}
      />
      <div
        className="absolute -right-8 -bottom-10 h-44 w-44 rounded-full blur-2xl opacity-40"
        style={{ background: tint }}
      />
      <span
        className="absolute right-[6%] bottom-[4%] font-display text-[clamp(2rem,26cqw,5.5rem)] leading-none font-semibold select-none"
        style={{ color: `color-mix(in srgb, ${tint} 55%, transparent)` }}
      >
        {initials}
      </span>
      {label && (
        <span
          className="absolute left-5 bottom-5 text-[11px] font-bold uppercase tracking-[0.14em]"
          style={{ color: `color-mix(in srgb, ${tint} 80%, var(--ink))` }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
