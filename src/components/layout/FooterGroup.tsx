"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { IconChevronDown } from "@tabler/icons-react";

/** A footer link column. On phones it folds behind its heading so the footer is a
 *  short list of groups instead of two dozen stacked links; from sm up it is open. */
export function FooterGroup({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <nav aria-label={title} className="col-span-2 border-b border-[var(--border)] sm:col-span-1 sm:border-0">
      <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink)] sm:mb-4">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-12 w-full items-center justify-between uppercase tracking-[0.14em] sm:hidden"
        >
          {title}
          <IconChevronDown size={15} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        <span className="hidden sm:inline">{title}</span>
      </h3>
      <ul id={id} className={`${open ? "block pb-3" : "hidden"} sm:block lg:space-y-2.5`}>
        {links.map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="block py-2.5 lg:inline lg:py-0 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
