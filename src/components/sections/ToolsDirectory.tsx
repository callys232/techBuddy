"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { IconSearch, IconX, IconClock, IconCrown, IconSparkles, IconArrowRight } from "@tabler/icons-react";
import { FREE_TOOLS, TOOL_CATEGORIES, type ToolCategory } from "@/mock/tools";

type FilterId = "all" | "popular" | ToolCategory;

export function ToolsDirectory() {
  const [category, setCategory] = useState<FilterId>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FREE_TOOLS.filter((tool) => {
      const catMatch =
        category === "all"
          ? true
          : category === "popular"
          ? Boolean(tool.popular)
          : category === "premium"
          ? Boolean(tool.premium)
          : tool.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.desc.toLowerCase().includes(q) ||
        (tool.badge?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [category, query]);

  return (
    <div className="max-w-5xl mx-auto">
      {/* ── Search + Category Filter Bar ─────────────────────────────────── */}
      <div className="card p-4 sm:p-5 mb-7 space-y-4">
        <div className="relative">
          <IconSearch
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you want to do? (e.g. WhatsApp bot, Paystack fees, invoice, resume...)"
            aria-label="Search free tools"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--page)] pl-10 pr-10 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] hover:text-[var(--ink)]"
            >
              <IconX size={15} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
          {TOOL_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={[
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all active:scale-95",
                  active
                    ? cat.id === "premium"
                      ? "bg-amber-500 text-white border-amber-500"
                      : "bg-[var(--brand)] text-[var(--brand-ink)] border-[var(--brand)]"
                    : "bg-[var(--page)] border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                ].join(" ")}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Result Count ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-4 px-1">
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          Showing <strong className="text-[var(--ink)]">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "tool" : "tools"}
          {category === "all" && !query ? " — free tools require no sign-up" : ""}
        </p>
        {(category !== "all" || query) && (
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
            className="text-xs font-semibold text-[var(--brand)] hover:underline"
          >
            Show all
          </button>
        )}
      </div>

      {/* ── Tool Grid ────────────────────────────────────────────────────── */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
              className={[
                "group flex flex-col rounded-[var(--radius-card)] bg-[var(--surface)] border p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-[0.99]",
                tool.premium
                  ? "border-amber-400/35 hover:border-amber-400/70"
                  : "border-[var(--border)] hover:border-[var(--brand)]/60",
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-2 mb-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--page)] border border-[var(--border)] text-xl">
                  {tool.icon}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--page)] border border-[var(--border)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)]">
                    <IconClock size={10} />
                    {tool.duration}
                  </span>
                  {tool.premium ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold font-mono uppercase tracking-wide text-amber-600 dark:text-amber-400">
                      <IconCrown size={10} />
                      Premium
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-semibold font-mono uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                      Free
                    </span>
                  )}
                </div>
              </div>

              <h2
                className={[
                  "font-heading font-bold text-base text-[var(--ink)] mb-1.5 transition-colors",
                  tool.premium ? "group-hover:text-amber-500" : "group-hover:text-[var(--brand)]",
                ].join(" ")}
              >
                {tool.title}
              </h2>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed flex-1 mb-4">
                {tool.desc}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                <span className="text-[11px] text-[var(--ink-faint)]">
                  {tool.premium ? "Account required" : "No sign-up needed"}
                </span>
                <span
                  className={[
                    "inline-flex items-center gap-1 text-xs font-semibold group-hover:gap-2 transition-all",
                    tool.premium ? "text-amber-600 dark:text-amber-400" : "text-[var(--brand)]",
                  ].join(" ")}
                >
                  Open <IconArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center max-w-md mx-auto">
          <IconSparkles size={24} className="mx-auto text-[var(--brand)] mb-2" />
          <p className="font-heading font-semibold text-[var(--ink)] mb-1">
            No tools matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-sm text-[var(--ink-muted)] mb-4">
            Try searching for WhatsApp, cost, Paystack, invoice, QR, or resume.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
            className="btn-primary h-10 px-5 text-xs"
          >
            View all {FREE_TOOLS.length} tools
          </button>
        </div>
      )}
    </div>
  );
}
