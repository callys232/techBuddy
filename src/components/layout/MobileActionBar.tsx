"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconArrowRight, IconBrandWhatsapp, IconMessageChatbot } from "@tabler/icons-react";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";

/** Pages where the bar would only get in the way: the visitor is already acting. */
const HIDDEN_ON = ["/quote", "/contact"];

/**
 * Phones only. The two actions that matter, always one thumb-tap away.
 * It appears once the hero's own buttons have scrolled out of view.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
          href={`https://wa.me/${WA}?text=${encodeURIComponent("Hi TechBuddy! I'd like to talk about a project.")}`}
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
