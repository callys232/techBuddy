import Link from "next/link";
import {
  IconBrandX,
  IconBrandLinkedin,
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconArrowRight,
} from "@tabler/icons-react";
import { FOOTER_LINKS, SOCIAL_LINKS } from "@/mock/navigation";
import { CatalystTechLogo } from "@/components/ui/Logo";
import type { ComponentType } from "react";

const SOCIAL_ICON_MAP: Record<string, ComponentType<{ size: number }>> = {
  x: IconBrandX,
  linkedin: IconBrandLinkedin,
  github: IconBrandGithub,
  instagram: IconBrandInstagram,
};

/* NEXT_PUBLIC_ so it can be shown in the page — TEAM_EMAIL is server-only. */
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@techbuddy.ng";
const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";

export function Footer() {
  return (
    <footer className="bg-[var(--surface)] border-t border-[var(--border)]">
      <div className="shell py-12 sm:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:gap-12">
          {/* Brand + direct contact */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" aria-label="TechBuddy home">
              <CatalystTechLogo size="md" />
            </Link>
            <p className="mt-4 text-sm text-[var(--ink-muted)] max-w-xs leading-relaxed">
              Software that makes running your business easier — websites,
              apps, payments and automation. Based in Lagos, working with
              clients everywhere.
            </p>

            <div className="mt-5 flex flex-col text-sm [&>*]:py-2.5 lg:[&>*]:py-1">
              <Link href="/quote" className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand)] hover:gap-2.5 transition-all">
                Get a free quote <IconArrowRight size={14} />
              </Link>
              <a
                href={`https://wa.me/${WA}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[#25D366] transition-colors"
              >
                <IconBrandWhatsapp size={16} /> WhatsApp
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">
                {CONTACT_EMAIL}
              </a>
            </div>

            {SOCIAL_LINKS.length > 0 && (
              <div className="mt-6 flex items-center gap-4">
                {SOCIAL_LINKS.map(({ iconName, href, label }) => {
                  const Icon = SOCIAL_ICON_MAP[iconName];
                  return (
                    <a
                      key={label}
                      href={href}
                      aria-label={label}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-11 w-11 items-center justify-center text-[var(--ink-faint)] hover:text-[var(--brand)] transition-colors"
                    >
                      <Icon size={19} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink)] mb-4">
                {title}
              </h3>
              <ul className="lg:space-y-2.5">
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
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[12px] text-[var(--ink-faint)]">
            © {new Date().getFullYear()} TechBuddy. All rights reserved.
          </p>
          <p className="text-[12px] text-[var(--ink-faint)]">Lagos, Nigeria · Remote-first, working worldwide</p>
        </div>
      </div>
    </footer>
  );
}
