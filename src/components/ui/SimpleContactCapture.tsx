"use client";

import { useId, useState } from "react";
import { IconCheck, IconAlertCircle } from "@tabler/icons-react";
import { validateContact, isEmailAddress } from "@/lib/validate";

interface SimpleContactCaptureProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (contact: string) => Promise<void> | void;
  captured: boolean;
  busy?: boolean;
  label?: string;
  helperText?: string;
  children?: React.ReactNode;
}

/**
 * Simple single-field capture for free tools: accepts EITHER an email address
 * OR a WhatsApp/phone number — no sign-up required.
 */
export function SimpleContactCapture({
  value,
  onChange,
  onSubmit,
  captured,
  busy = false,
  label = "Send me a copy (optional)",
  helperText = "Enter your email or WhatsApp number — no sign-up needed.",
  children,
}: SimpleContactCaptureProps) {
  const inputId = useId();
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = !validateContact(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateContact(value);
    setTouched(true);
    setError(err);
    if (err || busy) return;
    await onSubmit(value.trim());
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--page)] p-4">
      {captured ? (
        <div className="flex items-start gap-2 text-sm text-emerald-600 dark:text-emerald-400">
          <IconCheck size={16} className="shrink-0 mt-0.5" />
          <span>
            {isEmailAddress(value)
              ? `Saved! Check ${value} for your copy.`
              : `Saved for ${value}! You can also tap WhatsApp below to chat directly.`}
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
          >
            {label}
          </label>
          <div className="flex gap-2">
            <div className="flex-1 min-w-0">
              <input
                id={inputId}
                type="text"
                inputMode="email"
                value={value}
                onChange={(e) => {
                  onChange(e.target.value);
                  if (touched) setError(validateContact(e.target.value));
                }}
                onBlur={() => {
                  if (value.trim()) {
                    setTouched(true);
                    setError(validateContact(value));
                  }
                }}
                placeholder="Email or WhatsApp number"
                className={[
                  "w-full rounded-lg border bg-[var(--surface)] px-3 py-2 text-sm sm:text-xs text-[var(--ink)]",
                  "placeholder:text-[var(--ink-faint)] focus:outline-none focus:ring-1 transition-colors",
                  touched && error
                    ? "border-rose-400 focus:border-rose-400 focus:ring-rose-400/20"
                    : isValid && touched
                    ? "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/20"
                    : "border-[var(--border)] focus:border-[var(--brand)] focus:ring-[var(--brand)]/20",
                ].join(" ")}
              />
              {touched && error && (
                <span className="flex items-center gap-1 text-[11px] text-rose-500 mt-1">
                  <IconAlertCircle size={11} className="shrink-0" />
                  {error}
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[var(--brand)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-ink)] hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0 self-start"
            >
              {busy ? "…" : "Save"}
            </button>
          </div>
          <p className="text-[11px] text-[var(--ink-faint)] mt-2">{helperText}</p>
          {children}
        </form>
      )}
    </div>
  );
}
