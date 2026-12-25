"use client";

import { useEffect, useRef } from "react";

/**
 * Remembers a calculator's inputs in this browser (localStorage only; nothing is
 * sent anywhere), so a returning visitor picks up where they left off.
 *
 * - On first mount, unless `skip` (a shared ?r= link wins), the saved value is
 *   checked by `clean` and handed to `restore`. That happens in an animation-frame
 *   callback, after hydration, so server and browser HTML match.
 * - After that, every change to `value` is saved.
 */
export function useRememberedInputs<T>(
  key: string,
  value: T,
  restore: (saved: T) => void,
  clean: (raw: unknown) => T | null,
  skip = false,
) {
  const ready = useRef(false);
  const storageKey = `tb_inputs_${key}`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!skip) {
        try {
          const raw = localStorage.getItem(storageKey);
          const saved = raw ? clean(JSON.parse(raw)) : null;
          if (saved) restore(saved);
        } catch { /* storage blocked or bad JSON: start fresh */ }
      }
      ready.current = true;
    });
    return () => cancelAnimationFrame(frame);
    // Runs once per mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyed on the JSON, so callers can pass a fresh object each render.
  const json = JSON.stringify(value);
  useEffect(() => {
    if (!ready.current) return;
    try { localStorage.setItem(storageKey, json); } catch { /* ignore */ }
  }, [storageKey, json]);
}

/** Small checks for hand-written cleaners. */
export const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
export const num = (v: unknown, min: number, max: number) =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null;
export const oneOf = <S extends string>(v: unknown, ids: readonly S[]) =>
  typeof v === "string" && (ids as readonly string[]).includes(v) ? (v as S) : null;
