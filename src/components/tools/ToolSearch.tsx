"use client";

import { useEffect, useId, useState } from "react";
import { IconSearch, IconX } from "@tabler/icons-react";

/**
 * Filters the server-rendered tool cards in place: every card carries
 * data-tool-search (its title and description), every group section
 * data-tool-group. Groups with no match are hidden, and so is anything marked
 * data-tool-extra (promo bands) while a search is active. Without JavaScript
 * the full list simply shows.
 */
export function ToolSearch({ total }: { total: number }) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(total);
  const id = useId();

  useEffect(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    document.querySelectorAll<HTMLElement>("[data-tool-group]").forEach((group) => {
      let inGroup = 0;
      group.querySelectorAll<HTMLElement>("[data-tool-search]").forEach((card) => {
        const hay = card.dataset.toolSearch ?? "";
        const hit = words.every((w) => hay.includes(w));
        card.style.display = hit ? "" : "none"; // a class like `flex` would beat the hidden attribute
        if (hit) inGroup++;
      });
      group.style.display = inGroup === 0 ? "none" : "";
      count += inGroup;
    });
    document.querySelectorAll<HTMLElement>("[data-tool-extra]").forEach((el) => { el.style.display = words.length > 0 ? "none" : ""; });
    // Counting what the DOM now shows is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(count);
  }, [q]);

  return (
    <div className="mt-8 max-w-xl">
      <label htmlFor={id} className="sr-only">Search the free tools</label>
      <div className="relative">
        <IconSearch size={17} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
        <input
          id={id}
          type="text"
          role="searchbox"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tools: tax, invoice, WhatsApp…"
          autoComplete="off"
          className="h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-11 pr-11 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            <IconX size={16} />
          </button>
        )}
      </div>
      <p role="status" className="mt-2 min-h-5 pl-4 text-[13px] text-[var(--ink-faint)]">
        {q.trim()
          ? shown === 0
            ? "No tool matches that. Try another word, or ask us on the contact page."
            : `${shown} tool${shown === 1 ? "" : "s"} match`
          : ""}
      </p>
    </div>
  );
}
