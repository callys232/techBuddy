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
  IconInfoCircle,
} from "@tabler/icons-react";
import { ThemeToggle } from "./ThemeToggle";
import { NAV_LINKS } from "@/mock/navigation";
import { waHref } from "@/lib/site";
import { HAS_SUPABASE } from "@/lib/supabase/client";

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
  "/about": IconInfoCircle,
};

const NAV_DESC: Record<string, string> = {
  "/services": "Websites, apps, payments, automation",
  "/pricing": "Know the price before we start",
  "/portfolio": "How we approach real problems",
  "/tools": "Cost estimator, fee calculator, audits & more",
  "/about": "Who we are and how we work",
  "/news": "Tech news from Africa & around the world",
  "/templates": "Launch-ready starters",
  "/blog": "Insights for builders",
  "/devops": "Pipelines & infrastructure",
  "/talent": "Join our talent network",
  "/invest": "Equity & revenue share",
  "/contact": "Book a call · 24 hr reply",
};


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

  /* Lock body scroll while the mobile menu is open; Escape closes it */
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    if (menuOpen) document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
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
      <div className="shell flex h-[68px] items-center justify-between">
        {/* Logo */}
        <Link href="/" aria-label="TechBuddy home" className="shrink-0">
          <CatalystTechLogo size="md" />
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
                    : "text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/40",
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
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {/* Dashboard (only when sign-in is switched on) */}
          {HAS_SUPABASE && <Link
            href="/dashboard"
            aria-label="Your dashboard"
            className="hidden sm:flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)]/60 hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
          >
            <IconUserCircle size={17} />
          </Link>}

          {/* Get a quote CTA */}
          <Link href="/quote" className="btn-primary hidden sm:inline-flex h-11 px-4 text-[13px]">
            Get a free quote
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="lg:hidden flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] hover:border-[var(--brand)] transition-colors"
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
            key="menu-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
            // The header is transformed, so "fixed" here is relative to it: size by height, not bottom.
            className="lg:hidden fixed inset-x-0 top-[68px] h-[100dvh] -z-10 bg-black/55 backdrop-blur-[2px]"
          />
        )}
        {menuOpen && (
          <motion.div
            key="menu-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="lg:hidden border-t border-[var(--border)] bg-[var(--page)] px-[var(--container-px)] pb-6 pt-3"
          >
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
                      "flex items-center gap-4 rounded-xl px-4 py-3 transition-colors duration-150",
                      active
                        ? "bg-[var(--brand)]/8 text-[var(--brand)]"
                        : "text-[var(--ink)]/65 hover:bg-[var(--surface)] hover:text-[var(--ink)]",
                    ].join(" ")}
                  >
                    {Icon && (
                      <span
                        className={[
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                          active
                            ? "bg-[var(--brand)]/15"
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
                        <span className="block font-body text-[11.5px] text-[var(--ink-faint)] mt-0.5">
                          {desc}
                        </span>
                      )}
                    </span>
                    <IconChevronRight
                      size={14}
                      className="shrink-0 opacity-25"
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Bottom actions */}
            <div className={`mt-4 grid gap-2.5 ${HAS_SUPABASE ? "grid-cols-3" : "grid-cols-2"}`}>
              {HAS_SUPABASE && (
                <Link href="/dashboard" className="btn-ghost h-11 text-[13px]">
                  <IconUserCircle size={16} />
                  Account
                </Link>
              )}
              <a
                href={waHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost h-11 text-[13px]"
              >
                <IconBrandWhatsapp size={16} />
                WhatsApp
              </a>
              <Link href="/contact" className="btn-ghost h-11 text-[13px]">
                <IconMail size={16} />
                Contact
              </Link>
            </div>
            <Link href="/quote" className="btn-primary mt-2.5 h-12 w-full text-[14px]">
              <IconSparkles size={14} />
              Get a free quote
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
