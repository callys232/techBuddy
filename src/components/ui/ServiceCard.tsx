"use client";

import Link from "next/link";
import {
  IconCode,
  IconDeviceMobile,
  IconServer,
  IconShield,
  IconCloud,
  IconCreditCard,
  IconSearch,
  IconSettings,
  IconCurrencyBitcoin,
  IconArrowRight,
  IconClock,
} from "@tabler/icons-react";

const ICONS = {
  code: IconCode,
  "device-mobile": IconDeviceMobile,
  server: IconServer,
  shield: IconShield,
  cloud: IconCloud,
  "credit-card": IconCreditCard,
  search: IconSearch,
  settings: IconSettings,
  coin: IconCurrencyBitcoin,
} as const;

/** teal/amber/coral from the old 3-accent system map onto the suite-tint
 *  palette — avoiding suite-1 (blue) since that's already the brand color. */
const SUITE_TINT = {
  teal: "var(--suite-6)",
  amber: "var(--suite-4)",
  coral: "var(--suite-5)",
} as const;

interface ServiceCardProps {
  icon: keyof typeof ICONS;
  pain?: string;
  title: string;
  desc: string;
  outcome: string;
  tag: string;
  href: string;
  color?: keyof typeof SUITE_TINT;
  startingFrom: string;
  comingSoon?: boolean;
}

export function ServiceCard({
  icon,
  pain,
  title,
  desc,
  outcome,
  tag,
  href,
  color = "teal",
  startingFrom,
  comingSoon = false,
}: ServiceCardProps) {
  const Icon = ICONS[icon];

  const style = { "--suite-tint": SUITE_TINT[color] } as React.CSSProperties;
  const className = [
    "group flex flex-col gap-3.5 p-5 sm:p-6",
    comingSoon ? "card opacity-70 cursor-default" : "card-interactive",
  ].join(" ");

  const content = (
    <>
      {/* Icon + tag */}
      <div className="flex items-center justify-between gap-3">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--page)] border border-[var(--border)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105"
          style={{ color: "var(--suite-tint)" }}
        >
          <Icon size={19} />
        </span>
        <span
          className="micro-chip flex items-center gap-1 font-mono text-[11px] font-semibold rounded-[var(--radius-badge)] border border-transparent px-2.5 py-1"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--suite-tint) 12%, transparent)",
            color: "var(--suite-tint)",
          }}
        >
          {comingSoon && <IconClock size={11} />}
          {tag}
        </span>
      </div>

      {/* Pain → Solution Title + Description */}
      <div>
        {pain && (
          <p className="text-xs font-semibold text-rose-500/90 dark:text-rose-400 mb-1 leading-snug">
            {pain}
          </p>
        )}
        <h3 className="font-heading text-base sm:text-lg font-bold text-[var(--ink)] mb-1.5 group-hover:text-[var(--brand)] transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
          {desc}
        </p>
      </div>

      {/* Outcome line */}
      <p className="text-xs text-[var(--ink-muted)] leading-relaxed border-l-2 border-[var(--border)] pl-3 transition-colors duration-200 group-hover:border-[var(--suite-tint)]">
        {outcome}
      </p>

      {/* Footer: Starting price + CTA */}
      {!comingSoon && (
        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5 border-t border-[var(--border)]">
          {startingFrom ? (
            <span className="font-mono text-xs font-semibold text-[var(--ink)]">
              {startingFrom}
            </span>
          ) : (
            <span />
          )}
          <span className="flex items-center gap-1 text-sm font-semibold text-[var(--brand)] group-hover:gap-2 transition-all">
            View details <span className="micro-arrow"><IconArrowRight size={14} /></span>
          </span>
        </div>
      )}
    </>
  );

  if (comingSoon) {
    return (
      <div style={style} className={className}>
        {content}
      </div>
    );
  }

  return (
    <Link href={href} style={style} className={className}>
      {content}
    </Link>
  );
}
