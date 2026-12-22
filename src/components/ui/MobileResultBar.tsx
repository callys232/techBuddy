"use client";

import { IconArrowDown } from "@tabler/icons-react";

interface MobileResultBarProps {
  label: string;
  value: string;
  sublabel?: string;
  targetId: string;
  actionLabel?: string;
}

/**
 * Compact sticky summary shown only on mobile (< lg) so users can see their
 * live calculated output immediately while adjusting sliders/options, instead
 * of having to scroll to the bottom card.
 */
export function MobileResultBar({
  label,
  value,
  sublabel,
  targetId,
  actionLabel = "Next steps",
}: MobileResultBarProps) {
  const scrollToResult = () => {
    const el = document.getElementById(targetId);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="lg:hidden sticky top-[118px] z-20 -mx-1 mb-6 rounded-2xl border border-[var(--brand)]/30 bg-[var(--surface)]/95 backdrop-blur px-4 py-3 shadow-lg flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--brand)] font-semibold">
          {label}
        </p>
        <p className="font-display text-lg font-extrabold text-[var(--ink)] leading-tight truncate">
          {value}
        </p>
        {sublabel && (
          <p className="text-[11px] text-[var(--ink-muted)] truncate">{sublabel}</p>
        )}
      </div>
      <button
        type="button"
        onClick={scrollToResult}
        className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[var(--brand)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-ink)] active:scale-95 transition-transform"
      >
        <span>{actionLabel}</span>
        <IconArrowDown size={13} />
      </button>
    </div>
  );
}
