import Link from "next/link";
import { IconBrandWhatsapp, IconArrowRight, IconClock } from "@tabler/icons-react";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

export function CTAStrip() {
  return (
    <section className="relative overflow-hidden py-[var(--section-y)] text-center">
      {/* Ambient glow — centered orb */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_55%_65%_at_50%_50%,rgba(56,189,248,0.08)_0%,transparent_68%)]" />

      <div className="shell relative z-10 max-w-3xl">
        {/* Availability badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-sm px-4 py-1.5 text-[11px] font-semibold text-[var(--ink-muted)] mb-7">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Now booking new projects
        </div>

        <h2 className="font-heading font-extrabold text-[var(--ink)] leading-tight mb-4 tracking-[-0.02em] text-[clamp(1.85rem,4.5vw,3.25rem)] text-balance">
          Start with what is not working.
          <br />
          <span className="text-[var(--brand)]">We&apos;ll help define the right build.</span>
        </h2>

        <p className="text-[var(--ink-muted)] mb-9 text-sm sm:text-[15px] leading-relaxed max-w-xl mx-auto">
          Tell us what needs to work better. We&apos;ll review the context, identify the key unknowns, and reply with a practical next step and budget range.
        </p>

        {/* Two CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-stretch sm:items-center max-w-md sm:max-w-none mx-auto mb-9">
          <Link href="/quote" className="btn-primary px-8 py-3.5 text-sm">
            Get a project estimate
            <IconArrowRight size={15} />
          </Link>
          <a
            href={`https://wa.me/${WA}?text=${encodeURIComponent("Hi! I'd like to discuss a project with TechBuddy.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-8 py-3.5 text-sm font-semibold text-[var(--ink)] hover:border-[#25D366]/60 hover:text-[#25D366] transition-all active:scale-[0.97]"
          >
            <IconBrandWhatsapp size={16} className="text-[#25D366]" />
            WhatsApp us directly
          </a>
        </div>

        {/* Reassurance strip */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-[var(--ink-muted)]">
          <span className="flex items-center gap-1.5">
            <IconClock size={12} />
            Reply within 24 hours
          </span>
          <span className="w-1 h-1 rounded-full bg-[var(--ink-faint)]" />
          <span>Free consultation · No obligation</span>
          <span className="w-1 h-1 rounded-full bg-[var(--ink-faint)]" />
          <span>NDPR compliant</span>
          <span className="w-1 h-1 rounded-full bg-[var(--ink-faint)]" />
          <Link href="/pricing" className="font-semibold text-[var(--brand)] hover:underline">
            View pricing →
          </Link>
        </div>
      </div>
    </section>
  );
}
