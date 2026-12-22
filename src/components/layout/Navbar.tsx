"use client";

import { useState, useEffect, useRef, type ComponentType } from "react";
import Link from "next/link";
import { CatalystTechLogo } from "@/components/ui/Logo";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconCode,
  IconBriefcase,
  IconLayoutGrid,
  IconNews,
  IconServer,
  IconUsers,
  IconTrendingUp,
  IconMail,
  IconBrandWhatsapp,
  IconMenu2,
  IconX,
  IconSparkles,
  IconChevronRight,
  IconTools,
  IconTag,
  IconUserCircle,
} from "@tabler/icons-react";
import { ThemeToggle } from "./ThemeToggle";
import { NAV_LINKS } from "@/mock/navigation";

/* ── Nav metadata (UI-layer, not in mock) ───────────────────────────────────── */

const NAV_ICONS: Record<
  string,
  ComponentType<{ size?: number; className?: string }>
> = {
  "/services": IconCode,
  "/pricing": IconTag,
  "/portfolio": IconBriefcase,
  "/tools": IconTools,
  "/templates": IconLayoutGrid,
  "/blog": IconNews,
  "/news": IconNews,
  "/devops": IconServer,
  "/talent": IconUsers,
  "/invest": IconTrendingUp,
  "/contact": IconMail,
};

const NAV_DESC: Record<string, string> = {
  "/services": "Web, mobile, DevOps, AI & more",
  "/pricing": "Transparent Naira pricing, no hidden fees",
  "/portfolio": "Products we've shipped",
  "/tools": "Resume maker, estimator, stack picker & audit",
  "/news": "Tech news from Africa & around the world",
  "/templates": "Launch-ready starters",
  "/blog": "Insights for builders",
  "/devops": "Pipelines & infrastructure",
  "/talent": "Join our talent network",
  "/invest": "Equity & revenue share",
  "/contact": "Book a call · 24 hr reply",
};

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

/* ── Component ──────────────────────────────────────────────────────────────── */

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const pathname = usePathname();

  /* Close mobile menu on route change — deferred to avoid sync setState in effect */
  useEffect(() => {
    const id = setTimeout(() => setMenuOpen(false), 0);
    return () => clearTimeout(id);
  }, [pathname]);

  /* Scroll: glass + hide-on-down / show-on-up */
  useEffect(() => {
    const handler = () => {
      const curr = window.scrollY;
      setScrolled(curr > 12);
      setVisible(curr < lastScrollY.current || curr < 80);
      lastScrollY.current = curr;
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* Lock body scroll when mobile menu is open */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className={[
        "fixed top-0 left-0 right-0 z-40 navbar-slide",
        visible ? "navbar-visible" : "navbar-hidden",
        scrolled || menuOpen
          ? "glass shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
          : "bg-transparent",
      ].join(" ")}
    >
      {/* ── Main bar ─────────────────────────────────────────────────────────── */}
      <div className="shell flex h-[68px] items-center justify-between gap-2">
        {/* Logo — visible on ALL screen sizes so mobile users can orient and return home */}
        <Link href="/" aria-label="TechBuddy home" className="shrink-0 flex items-center">
          <CatalystTechLogo size="md" className="sm:hidden" />
          <CatalystTechLogo size="lg" className="hidden sm:block" />
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden lg:flex items-center gap-0.5"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map(({ label, href }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={[
                  "relative flex items-center gap-1.5 rounded-lg px-3.5 py-2",
                  "font-heading text-[13px] font-medium transition-colors duration-150",
                  active
                    ? "text-[var(--brand)] bg-[var(--brand)]/8"
                    : "text-[var(--ink)]/50 hover:text-[var(--ink)] hover:bg-[var(--surface)]/40",
                ].join(" ")}
              >
                {label}
                <span
                  className={[
                    "nav-indicator absolute bottom-1 left-1/2 -translate-x-1/2 h-[2.5px] rounded-full bg-[var(--brand)]",
                    active ? "w-[18px]" : "w-0",
                  ].join(" ")}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          {/* Dashboard */}
          <Link
            href="/dashboard"
            aria-label="Your dashboard"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
          >
            <IconUserCircle size={17} />
          </Link>

          {/* Compact mobile quick CTA */}
          <Link
            href="/tools"
            className="sm:hidden inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--ink)] active:scale-95 transition-all"
          >
            <IconTools size={13} className="text-[var(--brand)]" />
            Tools
          </Link>

          {/* Get a quote CTA */}
          <Link href="/quote" className="btn-primary hidden sm:inline-flex h-9 px-4 text-[13px]">
            <IconSparkles size={13} />
            Get a quote
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--brand)] transition-colors"
          >
            {menuOpen ? <IconX size={17} /> : <IconMenu2 size={17} />}
          </button>
        </div>
      </div>

      {/* Gradient bottom separator */}
      <div className="gradient-line" />

      {/* ── Mobile menu ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="lg:hidden max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-[var(--border)] bg-[var(--page)] px-[var(--container-px)] pb-8 pt-3 shadow-2xl"
          >
            {/* Quick action banner on mobile */}
            <div className="mb-3 grid grid-cols-2 gap-2">
              <Link href="/quote" className="btn-primary h-11 text-[13px] px-3">
                <IconSparkles size={14} />
                Get a quote
              </Link>
              <a
                href={`https://wa.me/${WA}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#25D366] text-white text-[13px] font-semibold px-3 active:scale-95 transition-transform"
              >
                <IconBrandWhatsapp size={16} />
                WhatsApp
              </a>
            </div>

            {/* Nav links */}
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map(({ label, href }) => {
                const Icon = NAV_ICONS[href];
                const desc = NAV_DESC[href];
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={[
                      "flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition-colors duration-150",
                      active
                        ? "bg-[var(--brand)]/10 text-[var(--brand)]"
                        : "text-[var(--ink)]/75 hover:bg-[var(--surface)] hover:text-[var(--ink)]",
                    ].join(" ")}
                  >
                    {Icon && (
                      <span
                        className={[
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)]",
                          active
                            ? "bg-[var(--brand)]/15 border-[var(--brand)]/30"
                            : "bg-[var(--surface)]",
                        ].join(" ")}
                      >
                        <Icon size={17} />
                      </span>
                    )}
                    <span className="flex-1 min-w-0">
                      <span className="block font-heading text-[14px] font-semibold leading-snug">
                        {label}
                      </span>
                      {desc && (
                        <span className="block font-body text-[12px] text-[var(--ink-muted)] mt-0.5">
                          {desc}
                        </span>
                      )}
                    </span>
                    <IconChevronRight
                      size={15}
                      className="shrink-0 opacity-35"
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Secondary actions */}
            <div className="mt-4 pt-4 border-t border-[var(--border)] flex items-center justify-between gap-2">
              <Link href="/dashboard" className="btn-ghost flex-1 h-10 text-[13px]">
                <IconUserCircle size={16} />
                Premium Account
              </Link>
              <Link href="/contact" className="btn-ghost flex-1 h-10 text-[13px]">
                <IconMail size={16} />
                Contact
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
