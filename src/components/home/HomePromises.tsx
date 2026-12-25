import { IconShieldCheck } from "@tabler/icons-react";
import { CtaBand } from "@/components/layout/CtaBand";
import { PROMISES } from "@/mock/situations";

const TINTS = ["#2B4BFF", "#00D68F", "#FF3D8B", "#FF9F1A", "#8B5CFF", "#38BDF8", "#FFD23F", "#FF6FB5"];

/** Replaces the old stats bar and testimonials. We don't have verified
 *  numbers or client quotes to show yet, so the trust argument is the
 *  commitments every contract includes — things a visitor can hold us to. */
export function HomePromises() {
  return (
    <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 self-start">
          <p className="eyebrow mb-4">Why it&apos;s low-risk</p>
          <h2 className="h-display">What you can hold us to.</h2>
          <p className="lead mt-5">
            Trusting someone with your idea is a big step. So every promise
            goes into your contract, in writing.
          </p>
        </div>

        <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {PROMISES.map((p, i) => (
            <div key={p.title} className="flex gap-4" style={{ ["--tint" as string]: TINTS[i % TINTS.length] }}>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{ background: "color-mix(in srgb, var(--tint) 16%, transparent)", color: "var(--tint)", boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--tint) 35%, transparent)" }}
              >
                <IconShieldCheck size={20} />
              </span>
              <div>
                <h3 className="font-display text-lg text-[var(--ink)]">{p.title}</h3>
                <p className="mt-1.5 text-[14px] text-[var(--ink-muted)] leading-relaxed">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="shell mt-12 sm:mt-16">
        <CtaBand
          bare
          palette="forest"
          motif="quarters"
          artLabel="Signed promises"
          title="Get every promise in writing."
          line="Start with a Scoping Week: a fixed price before any code."
          primary={{ label: "Book a Scoping Week", href: "/quote?from=Scoping%20Week" }}
          secondary={{ label: "See pricing", href: "/pricing" }}
        />
      </div>
    </section>
  );
}
