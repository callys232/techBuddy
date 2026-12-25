"use client";

import { useEffect, useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";

interface MobileResultBarProps {
  /** id of the full result panel; the bar hides while it's on screen. */
  targetId: string;
  label: string;
  value: string;
  sub?: string;
}

/**
 * Phones only. On a phone the result sits below every input, so a tap on an
 * option changes a number the visitor can't see. This bar shows the live
 * headline figure at the bottom of the screen; tapping it jumps to the full
 * breakdown, and it steps aside once that breakdown is in view.
 */
export function MobileResultBar({ targetId, label, value, sub }: MobileResultBarProps) {
  const [targetVisible, setTargetVisible] = useState(true);
  const [pulse, setPulse] = useState(false);
  const [lastValue, setLastValue] = useState(value);

  // Brief highlight whenever the figure changes (set during render, not in an effect).
  if (value !== lastValue) {
    setLastValue(value);
    setPulse(true);
  }

  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setPulse(false), 450);
    return () => clearTimeout(t);
  }, [pulse]);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setTargetVisible(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [targetId]);

  const shown = !targetVisible;
  return (
    <button
      type="button"
      onClick={() => document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" })}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
      className={[
        "lg:hidden fixed inset-x-3 z-40 flex items-center justify-between gap-3 rounded-2xl border border-[var(--brand)]/40 bg-[var(--surface)]/95 px-4 py-3 text-left shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300",
        "bottom-[calc(12px+env(safe-area-inset-bottom))]",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[150%] opacity-0",
      ].join(" ")}
    >
      <span className="min-w-0">
        <span className="block text-[11.5px] uppercase tracking-wide text-[var(--ink-faint)]">{label}</span>
        <span className={`block truncate font-display text-[19px] font-extrabold transition-colors ${pulse ? "text-[var(--good)]" : "text-[var(--brand)]"}`} aria-live="polite">{value}</span>
        {sub && <span className="block truncate text-[12px] text-[var(--ink-muted)]">{sub}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-[var(--ink)]">
        Details <IconChevronDown size={15} />
      </span>
    </button>
  );
}
