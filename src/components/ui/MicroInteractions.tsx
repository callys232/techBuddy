"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const CARDS = ".wash, .card, .card-quiet, .card-interactive, .feature-card, [data-mi]";
const SPOT = ".wash, .card-interactive, .feature-card";

/**
 * Site-wide micro-interactions, mounted once in the root layout:
 * a reading-progress bar, cards that rise in one after another as they
 * scroll into view, and a pointer spotlight on hoverable cards.
 * The styles live in globals.css under "Micro-interactions".
 */
export function MicroInteractions() {
  const pathname = usePathname();

  // Progress bar and pointer spotlight: set up once.
  useEffect(() => {
    const bar = document.createElement("div");
    bar.className = "mi-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty("--mi-p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.(SPOT) as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onMove);
      bar.remove();
    };
  }, []);

  // Staggered card reveal: rescan on every page change.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const el = en.target as HTMLElement;
          el.classList.add("mi-show");
          el.classList.remove("mi-hide");
          io.unobserve(el);
          // Drop the helper classes once the animation is done.
          window.setTimeout(() => el.classList.remove("mi-show"), 1200);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const timer = window.setTimeout(() => {
      const fold = window.innerHeight;
      document.querySelectorAll<HTMLElement>(`main ${CARDS.split(", ").join(", main ")}`).forEach((el) => {
        if (el.dataset.miDone) return;
        el.dataset.miDone = "1";
        // Leave alone anything already on screen, nested in another card, or
        // in a sideways-scrolling row (it may never cross the viewport).
        const r = el.getBoundingClientRect();
        if (r.top < fold) return;
        if (el.parentElement?.closest(CARDS)) return;
        if (el.closest(".swipe-row") || r.left >= window.innerWidth || r.right <= 0) return;
        const scroller = el.parentElement;
        if (scroller && scroller.scrollWidth > scroller.clientWidth + 4 && getComputedStyle(scroller).overflowX !== "visible") return;
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        el.style.setProperty("--mi-i", String(Math.min(5, Math.max(0, siblings.indexOf(el)))));
        el.classList.add("mi-hide");
        io.observe(el);
      });
    }, 60);

    return () => { window.clearTimeout(timer); io.disconnect(); };
  }, [pathname]);

  return null;
}
