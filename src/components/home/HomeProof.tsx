import Image from "next/image";
import { IconBrandLinkedin, IconBrandX } from "@tabler/icons-react";
import { FOUNDER, TESTIMONIALS, PROOF_STATS } from "@/content/proof";

/** "Who you'll work with" — renders nothing until FOUNDER is filled in. */
export function FounderSection() {
  if (!FOUNDER) return null;
  const f = FOUNDER;
  return (
    <section className="py-[var(--section-y)]">
      <div className="shell">
        <div className="card p-7 sm:p-10 grid gap-8 md:grid-cols-[200px_1fr] md:gap-12 items-center">
          <div className="relative aspect-square w-40 md:w-full overflow-hidden rounded-2xl bg-[var(--border)]">
            <Image src={f.photo} alt={f.name} fill className="object-cover" sizes="200px" />
          </div>
          <div>
            <p className="eyebrow mb-4">Who you&apos;ll work with</p>
            <blockquote className="font-display text-[clamp(1.3rem,1.1rem+0.8vw,1.75rem)] leading-snug text-[var(--ink)]">
              &ldquo;{f.note}&rdquo;
            </blockquote>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-semibold text-[var(--ink)]">{f.name}</span>
              <span className="text-[14px] text-[var(--ink-muted)]">{f.role}</span>
              {f.linkedin && (
                <a href={f.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} on LinkedIn`} className="text-[var(--ink-faint)] hover:text-[var(--brand)]">
                  <IconBrandLinkedin size={18} />
                </a>
              )}
              {f.x && (
                <a href={f.x} target="_blank" rel="noopener noreferrer" aria-label={`${f.name} on X`} className="text-[var(--ink-faint)] hover:text-[var(--brand)]">
                  <IconBrandX size={17} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Client quotes and sourced numbers — renders nothing while both are empty. */
export function ProofSection() {
  if (TESTIMONIALS.length === 0 && PROOF_STATS.length === 0) return null;
  return (
    <section className="py-[var(--section-y)]">
      <div className="shell">
        <p className="eyebrow mb-4">From our clients</p>
        <h2 className="h-display max-w-2xl mb-12">In their words.</h2>

        {PROOF_STATS.length > 0 && (
          <dl className="mb-12 grid gap-6 grid-cols-2 md:grid-cols-4 border-y border-[var(--border)] py-8">
            {PROOF_STATS.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="stat-value">{s.value}</dd>
                <dd className="stat-label">{s.label}</dd>
              </div>
            ))}
          </dl>
        )}

        {TESTIMONIALS.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name + t.company} className="card p-7 flex flex-col">
                <blockquote className="flex-1 text-[16px] leading-relaxed text-[var(--ink)]">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 pt-5 border-t border-[var(--border)] text-[14px]">
                  <span className="block font-semibold text-[var(--ink)]">{t.name}</span>
                  <span className="text-[var(--ink-muted)]">
                    {t.role},{" "}
                    {t.href ? (
                      <a href={t.href} target="_blank" rel="noopener noreferrer" className="link-underline">{t.company}</a>
                    ) : t.company}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
