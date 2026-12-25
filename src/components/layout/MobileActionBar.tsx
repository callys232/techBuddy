"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconArrowRight, IconBrandWhatsapp, IconMessageChatbot } from "@tabler/icons-react";
import { waHref } from "@/lib/site";


/** Pages where the bar would only get in the way: the visitor is already
 *  acting. Tool pages have their own result bar and next steps. */
const HIDDEN_ON = ["/quote", "/contact", "/tools/"];

/**
 * Phones only. The two actions that matter, always one thumb-tap away.
 * It appears once the hero's own buttons have scrolled out of view.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [typing, setTyping] = useState(false);
  const shown = scrolled && !typing;

  useEffect(() => {
    // Appears once the hero's own buttons have scrolled away.
    const onScroll = () => setScrolled(window.scrollY > 600);
    // Steps aside while the on-screen keyboard is up.
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && t.matches("input, textarea, select, [contenteditable]");
    const onFocusIn = (e: FocusEvent) => { if (isField(e.target)) setTyping(true); };
    const onFocusOut = (e: FocusEvent) => { if (isField(e.target)) setTyping(false); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  if (HIDDEN_ON.some((p) => pathname?.startsWith(p))) return null;

  return (
    <div
      className={[
        "md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--page)]/95 backdrop-blur-md",
        "px-3 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] transition-transform duration-300",
        shown ? "translate-y-0" : "translate-y-full",
      ].join(" ")}
      aria-hidden={!shown}
    >
      <div className="flex items-center gap-2">
        <Link
          href="/quote"
          tabIndex={shown ? 0 : -1}
          className="btn-primary h-12 flex-1 text-[15px]"
        >
          Get a free quote <IconArrowRight size={16} />
        </Link>
        <a
          href={waHref("Hi TechBuddy! I'd like to talk about a project.")}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={shown ? 0 : -1}
          aria-label="Chat on WhatsApp"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white"
        >
          <IconBrandWhatsapp size={22} />
        </a>
        <button
          type="button"
          tabIndex={shown ? 0 : -1}
          aria-label="Ask our project assistant"
          onClick={() => window.dispatchEvent(new Event("open-agent-widget"))}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)]"
        >
          <IconMessageChatbot size={21} />
        </button>
      </div>
    </div>
  );
}
