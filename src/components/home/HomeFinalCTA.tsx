import Link from "next/link";
import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2348000000000";

export function HomeFinalCTA() {
  return (
    <section className="py-[var(--section-y)]">
      <div className="shell">
        <div className="relative overflow-hidden rounded-[28px] border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-14 sm:px-14 sm:py-20">
          <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_80%_80%_at_100%_0%,#000_20%,transparent_75%)]" />
          <div aria-hidden className="glow-orb -right-32 -top-32 h-96 w-96 opacity-80" />
          <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--brand)] to-transparent opacity-70" />
          <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -right-24 -bottom-24 h-[300px] w-[300px] opacity-60 sm:opacity-100 lg:-right-6 lg:-bottom-10 lg:h-[420px] lg:w-[420px]">
            <path d="M400 120v280H120a280 280 0 0 1 280-280z" fill="#2B4BFF" />
            <circle className="geo-drift" cx="170" cy="150" r="54" fill="#00F0A0" />
            <rect x="250" y="40" width="40" height="150" rx="20" fill="#FF3D8B" transform="rotate(30 270 115)" />
            <circle cx="330" cy="300" r="22" fill="#FFD23F" />
          </svg>
          <div className="relative max-w-2xl">
            <p className="eyebrow mb-5">Start here</p>
            <h2 className="h-display">
              Tell us what&apos;s <span className="text-glow">slowing you down.</span>
            </h2>
            <p className="mt-5 text-[17px] leading-relaxed text-[var(--ink-muted)]">
              Describe the problem in a few lines. Within a working day you&apos;ll
              get an honest answer: what we&apos;d build, roughly what it costs,
              and whether we&apos;re the right fit. No sales pitch.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <Link
                href="/quote"
                className="btn-primary h-12 px-7 text-[15px]"
              >
                Get a free quote <IconArrowRight size={15} />
              </Link>
              <a
                href={`https://wa.me/${WA}?text=${encodeURIComponent("Hi TechBuddy! I'd like to talk about a project.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost h-12 px-7 text-[15px]"
              >
                <IconBrandWhatsapp size={16} /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
