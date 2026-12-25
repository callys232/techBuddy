"use client";

import { useId } from "react";

interface MoneyInputProps {
  label: string;
  value: number;
  onChange: (n: number) => void;
  hint?: string;
  /** Shown before the number; defaults to ₦. */
  prefix?: string;
  suffix?: string;
  max?: number;
}

const toDigits = (s: string) => Number(s.replace(/[^\d.]/g, "")) || 0;

/** A ₦ amount field that shows thousands separators and opens the number pad on phones. */
export function MoneyInput({ label, value, onChange, hint, prefix = "₦", suffix, max = 10_000_000_000 }: MoneyInputProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">{label}</label>
      <div className="flex h-12 items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 focus-within:border-[var(--brand)]">
        {prefix && <span className="mr-2 text-[15px] text-[var(--ink-faint)]">{prefix}</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value ? value.toLocaleString("en-NG", { maximumFractionDigits: 2 }) : ""}
          placeholder="0"
          onChange={(e) => onChange(Math.min(toDigits(e.target.value), max))}
          className="min-w-0 flex-1 bg-transparent text-[16px] font-medium text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        {suffix && <span className="ml-2 text-[13px] text-[var(--ink-faint)]">{suffix}</span>}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[12.5px] text-[var(--ink-faint)]">{hint}</p>}
    </div>
  );
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border)] p-4 hover:border-[var(--brand)]/50">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--brand)]" />
      <span>
        <span className="block text-[14px] font-semibold text-[var(--ink)]">{label}</span>
        {hint && <span className="mt-0.5 block text-[12.5px] text-[var(--ink-faint)]">{hint}</span>}
      </span>
    </label>
  );
}

export function Stat({ label, value, sub, big = false }: { label: string; value: string; sub?: string; big?: boolean }) {
  return (
    <div>
      <p className="text-[12.5px] uppercase tracking-wide text-[var(--ink-faint)]">{label}</p>
      <p className={`font-display font-extrabold text-[var(--ink)] ${big ? "text-[2rem] leading-tight text-[var(--brand)]" : "text-xl"}`}>{value}</p>
      {sub && <p className="text-[12.5px] text-[var(--ink-muted)]">{sub}</p>}
    </div>
  );
}
