/**
 * PageVectors — background for a page's opening section.
 * Previously drew animated geometric shapes; it now renders the site's
 * standard tech texture (fine grid + brand glow) so every page that still
 * uses it matches the rest of the design. The props are kept so existing
 * call sites keep compiling; `intensity` scales the glow.
 * Place as first child of a `relative overflow-hidden` section, with the
 * content above it in `relative z-10`.
 */
interface Props {
  variant?: "top-right" | "bottom-left" | "center" | "scattered" | "flow" | "technical" | "minimal";
  intensity?: number; /* 0–1 */
}

export function PageVectors({ intensity = 0.5 }: Props) {
  return (
    <>
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="glow-orb -left-32 -top-40 h-[440px] w-[440px]"
        style={{ opacity: Math.min(0.7, 0.3 + intensity * 0.5) }}
      />
    </>
  );
}
