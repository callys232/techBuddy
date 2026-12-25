import { EnquiryForm, type EnquiryFormProps } from "@/components/forms/EnquiryForm";

interface EnquirySectionProps {
  id?: string;
  eyebrow: string;
  title: string;
  lead: string;
  /** What happens after they send it, in order. */
  steps: string[];
  form: EnquiryFormProps;
  tinted?: boolean;
}

/** A page's own enquiry block: what happens next on one side, the form on the other. */
export function EnquirySection({ id, eyebrow, title, lead, steps, form, tinted }: EnquirySectionProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-20 py-[var(--section-y)] ${tinted ? "bg-[var(--surface)] border-y border-[var(--border)]" : ""}`}
    >
      <div className="shell grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 self-start">
          <p className="eyebrow mb-4">{eyebrow}</p>
          <h2 className="h-section">{title}</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[var(--ink-muted)]">{lead}</p>
          <ol className="mt-8 space-y-5">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--page)] font-mono text-[12px] text-[var(--ink-muted)]">
                  {i + 1}
                </span>
                <p className="pt-1 text-[15px] leading-relaxed text-[var(--ink)]">{s}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className={`rounded-2xl border border-[var(--border)] p-5 sm:p-8 shadow-[var(--shadow-card)] self-start ${tinted ? "bg-[var(--page)]" : "bg-[var(--surface)]"}`}>
          <EnquiryForm key={JSON.stringify(form.initialValues ?? {})} {...form} />
        </div>
      </div>
    </section>
  );
}
