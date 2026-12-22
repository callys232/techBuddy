import Link from "next/link";
import { IconArrowRight, IconShieldCheck, IconBolt, IconTools } from "@tabler/icons-react";
import { PageVectors } from "@/components/bg/PageVectors";
import { PainToSolutionRouter } from "@/components/sections/PainToSolutionRouter";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-gradient-to-b from-[var(--surface-soft)]/40 via-[var(--page)] to-[var(--page)] py-10 sm:py-16 lg:py-20">
      <PageVectors variant="top-right" intensity={0.35} />

      <div className="shell relative z-10">
        <div className="grid w-full items-center gap-10 lg:gap-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">Start with the problem</p>

            <h1 className="h-hero mb-5 text-balance">
              Stop losing customers to manual work and slow tech.
            </h1>

            <p className="lead max-w-xl mb-7 text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
              Tell us what&apos;s bottlenecking your business—missed WhatsApp leads, manual transfer checks, slow software, or an unbuilt app. Try a free tool in 30 seconds or let our engineers build the fix.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row items-stretch sm:items-center">
              <Link
                href="/quote"
                className="btn-primary px-6 py-3.5 text-sm inline-flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
              >
                <span>Fix my bottleneck</span>
                <IconArrowRight size={15} />
              </Link>
              <Link
                href="/tools"
                className="btn-ghost px-6 py-3.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <IconTools size={15} className="text-[var(--brand)]" />
                <span>Explore 19 free tools</span>
              </Link>
            </div>

            {/* Micro-trust indicators */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--ink-muted)] border-t border-[var(--border)] pt-5">
              <div className="flex items-center gap-1.5">
                <IconShieldCheck size={16} className="text-emerald-500 shrink-0" />
                <span>Free tools need no sign-up</span>
              </div>
              <div className="flex items-center gap-1.5">
                <IconBolt size={16} className="text-[var(--brand)] shrink-0" />
                <span>4–6 week milestone delivery</span>
              </div>
            </div>
          </div>

          {/* Interactive Pain Point → Instant Solution Router */}
          <div className="w-full">
            <PainToSolutionRouter />
          </div>
        </div>
      </div>
    </section>
  );
}
