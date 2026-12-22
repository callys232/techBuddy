"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconArrowLeft,
  IconChevronDown,
  IconBrandWhatsapp,
  IconCrown,
  IconCheck,
} from "@tabler/icons-react";
import { FREE_TOOLS } from "@/mock/tools";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

export function ToolTopBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Only show on individual tool pages, not on /tools index itself
  if (pathname === "/tools") return null;

  const current = FREE_TOOLS.find((t) => pathname.startsWith(t.href));

  const waHref = `https://wa.me/${WA}?text=${encodeURIComponent(
    `Hi TechBuddy! I'm using the ${current?.title ?? "free tool"} on your site and have a quick question.`
  )}`;

  return (
    <div className="border-b border-[var(--border)] bg-[var(--surface)]/90">
      <div className="max-w-6xl mx-auto px-[var(--container-px)] h-12 flex items-center justify-between gap-2">
        {/* Left: Back to all tools */}
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)] transition-colors shrink-0"
        >
          <IconArrowLeft size={14} />
          <span>All Tools</span>
        </Link>

        {/* Center/Right: Quick Tool Switcher + Status + WhatsApp Help */}
        <div className="flex items-center gap-2 min-w-0">
          {/* Status badge */}
          {current && (
            <span
              className={[
                "hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wide shrink-0",
                current.premium
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
              ].join(" ")}
            >
              {current.premium ? <IconCrown size={10} /> : <IconCheck size={10} />}
              {current.premium ? "Premium · Account" : `Free · ${current.duration}`}
            </span>
          )}

          {/* Switcher dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--page)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)] transition-colors max-w-[175px] sm:max-w-[230px]"
            >
              <span className="truncate">
                {current ? `${current.icon} ${current.title}` : "Switch tool"}
              </span>
              <IconChevronDown size={13} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-72 max-h-[65vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl z-50 origin-top-right"
                >
                  <p className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--ink-faint)]">
                    Jump to another tool
                  </p>
                  <div className="space-y-0.5">
                    {FREE_TOOLS.map((t) => {
                      const isCurrent = t.slug === current?.slug;
                      return (
                        <Link
                          key={t.slug}
                          href={t.href}
                          onClick={() => setOpen(false)}
                          className={[
                            "flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-colors",
                            isCurrent
                              ? "bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                              : "text-[var(--ink)]/80 hover:bg-[var(--page)]",
                          ].join(" ")}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="shrink-0">{t.icon}</span>
                            <span className="truncate">{t.title}</span>
                          </span>
                          <span className="text-[10px] text-[var(--ink-faint)] shrink-0">
                            {t.premium ? "Pro" : "Free"}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Help on WhatsApp */}
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ask about this tool on WhatsApp"
            className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/12 border border-[#25D366]/30 px-2.5 py-1.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366]/20 transition-colors shrink-0"
          >
            <IconBrandWhatsapp size={14} />
            <span className="hidden md:inline">Need help?</span>
          </a>
        </div>
      </div>
    </div>
  );
}
