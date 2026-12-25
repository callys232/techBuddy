"use client";

import { useId, useState, type ReactNode } from "react";
import { IconChevronDown } from "@tabler/icons-react";

/**
 * On phones, folds a long list behind a "What's included" toggle so plan cards
 * stay short enough to compare. From the sm breakpoint up the list is always shown
 * and the toggle is hidden. The list is in the server HTML either way.
 */
export function MobileFold({
  label = "What's included",
  count,
  className,
  children,
}: {
  label?: string;
  count?: number;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="sm:hidden mb-3 flex min-h-11 w-full items-center justify-between rounded-xl border border-[var(--border)] px-3.5 text-xs font-semibold text-[var(--ink)]"
      >
        <span>
          {label}
          {count != null && <span className="ml-1.5 font-mono text-[var(--ink-faint)]">({count})</span>}
        </span>
        <IconChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div id={id} className={open ? "block" : "hidden sm:block"}>
        {children}
      </div>
    </div>
  );
}
