"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { IconSearch, IconBrandWhatsapp, IconSparkles, IconX } from "@tabler/icons-react";
import { ServiceCard } from "@/components/ui/ServiceCard";
import {
  SERVICE_TABS,
  SERVICE_CATEGORY_TO_TAB,
  ALL_SERVICES,
} from "@/mock/services";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

const QUICK_GOALS = [
  { label: "Launch a web or mobile app", tab: "product", query: "" },
  { label: "Automate WhatsApp & payments", tab: "automation", query: "" },
  { label: "Audit, fix or scale my system", tab: "infra", query: "" },
  { label: "Ongoing support & growth", tab: "growth", query: "" },
] as const;

export function ServicesContent() {
  const [activeTab, setActiveTab] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_SERVICES.filter((s) => {
      const tabMatch =
        activeTab === "all" ||
        SERVICE_CATEGORY_TO_TAB[s.category] === activeTab;
      if (!tabMatch) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.desc.toLowerCase().includes(q) ||
        s.outcome.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q)
      );
    });
  }, [activeTab, query]);

  return (
    <div className="max-w-6xl mx-auto">
      {/* ── Quick-pick goal helper ───────────────────────────────────────── */}
      <div className="card p-4 sm:p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1.5">
            <IconSparkles size={14} className="text-[var(--brand)]" />
            Not sure where to start? Pick your goal:
          </p>
          {(activeTab !== "all" || query) && (
            <button
              type="button"
              onClick={() => {
                setActiveTab("all");
                setQuery("");
              }}
              className="self-start sm:self-auto text-xs font-medium text-[var(--brand)] hover:underline"
            >
              Reset filter
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {QUICK_GOALS.map((g) => {
            const active = activeTab === g.tab && !query;
            return (
              <button
                key={g.tab}
                type="button"
                onClick={() => {
                  setActiveTab(active ? "all" : g.tab);
                  setQuery("");
                }}
                className={[
                  "rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-[13px] font-medium transition-all active:scale-[0.98]",
                  active
                    ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                    : "border-[var(--border)] bg-[var(--page)] text-[var(--ink)]/75 hover:border-[var(--brand)]/50",
                ].join(" ")}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Search + 5 Simple Category Pills ─────────────────────────────── */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
          {SERVICE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  "shrink-0 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold border transition-all active:scale-95",
                  active
                    ? "bg-[var(--brand)] text-[var(--brand-ink)] border-[var(--brand)] shadow-xs"
                    : "bg-[var(--surface)] border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <IconSearch
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services..."
            aria-label="Search services"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-9 pr-8 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] hover:text-[var(--ink)]"
            >
              <IconX size={14} />
            </button>
          )}
        </div>
      </div>

      {/* ── Results grid ─────────────────────────────────────────────────── */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <ServiceCard key={s.title} {...s} />
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center max-w-md mx-auto">
          <p className="font-heading font-semibold text-[var(--ink)] mb-1">
            No matching service found
          </p>
          <p className="text-sm text-[var(--ink-muted)] mb-5">
            We build custom software too — tell us what you have in mind and we&apos;ll point you in the right direction.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                setActiveTab("all");
                setQuery("");
              }}
              className="btn-ghost h-10 px-4 text-xs"
            >
              Show all services
            </button>
            <a
              href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hi TechBuddy! I'm looking for help with: ${query}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#25D366] text-white px-4 text-xs font-semibold"
            >
              <IconBrandWhatsapp size={15} />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* ── Direct guidance strip ────────────────────────────────────────── */}
      <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-heading font-bold text-base text-[var(--ink)]">
            Still deciding? Get a straight answer in 5 minutes.
          </p>
          <p className="text-sm text-[var(--ink-muted)] mt-0.5">
            Message our engineers directly on WhatsApp or try our free Cost Estimator first.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          <Link href="/tools/cost-estimator" className="btn-ghost h-10 px-4 text-xs flex-1 sm:flex-initial">
            Estimate cost
          </Link>
          <a
            href={`https://wa.me/${WA}?text=${encodeURIComponent("Hi TechBuddy! I'd like help choosing the right service for my business.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#25D366] text-white px-5 text-xs font-semibold flex-1 sm:flex-initial hover:opacity-90 transition-opacity"
          >
            <IconBrandWhatsapp size={15} />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
