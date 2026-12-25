"use client";

import { useId, useState } from "react";
import { IconArrowRight, IconBrandWhatsapp, IconCheck, IconLoader2 } from "@tabler/icons-react";
import type { ContactInput } from "@/lib/validations/contact";
import { waHref } from "@/lib/site";
import { serverError } from "@/lib/validate";


export type EnquiryField =
  | { kind: "text" | "url" | "tel"; name: string; label: string; placeholder?: string; required?: boolean }
  | { kind: "textarea"; name: string; label: string; placeholder?: string; required?: boolean; rows?: number }
  /** Tap-to-pick buttons. `multi` allows several answers. */
  | { kind: "choice"; name: string; label: string; options: string[]; multi?: boolean; required?: boolean };

export interface EnquiryFormProps {
  /** Which inbox the message is filed under. */
  department: ContactInput["department"];
  /** First line of the message the team receives, e.g. "DevOps enquiry". */
  subject: string;
  fields: EnquiryField[];
  submitLabel: string;
  successTitle?: string;
  successBody?: string;
  /** Prefilled WhatsApp text for people who'd rather chat. */
  whatsappText?: string;
  /** Answers to start with, e.g. a template picked elsewhere on the page. */
  initialValues?: Record<string, string | string[]>;
}

const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--page)] px-4 py-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/15 transition-colors";

/**
 * A short, purpose-built enquiry form. Every page that needs its own questions
 * (DevOps, hiring, joining, templates) configures one of these; answers are
 * sent to the same contact inbox, labelled so the team knows what it is.
 */
export function EnquiryForm({
  department,
  subject,
  fields,
  submitLabel,
  successTitle = "Got it, thank you.",
  successBody = "A real person will reply within a working day.",
  whatsappText,
  initialValues,
}: EnquiryFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [values, setValues] = useState<Record<string, string | string[]>>(initialValues ?? {});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  // Unique per form: a page can show more than one (e.g. hire and join on /talent).
  const uid = useId();
  const [errMsg, setErrMsg] = useState("");
  const [missing, setMissing] = useState<string | null>(null);

  const setValue = (key: string, v: string | string[]) => setValues((s) => ({ ...s, [key]: v }));

  const toggle = (key: string, option: string, multi?: boolean) => {
    const current = values[key];
    if (!multi) return setValue(key, current === option ? "" : option);
    const list = Array.isArray(current) ? current : [];
    setValue(key, list.includes(option) ? list.filter((o) => o !== option) : [...list, option]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const gap = fields.find((f) => {
      if (!f.required) return false;
      const v = values[f.name];
      return Array.isArray(v) ? v.length === 0 : !v?.trim();
    });
    if (gap) return setMissing(gap.label);
    setMissing(null);

    const lines = fields
      .map((f) => {
        const v = values[f.name];
        const text = Array.isArray(v) ? v.join(", ") : v?.trim();
        return text ? `${f.label}: ${text}` : null;
      })
      .filter(Boolean);
    const message = [`[${subject}]`, ...lines].join("\n");

    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, department, message }),
      });
      if (!res.ok) { setErrMsg(await serverError(res)); setStatus("error"); return; }
      setStatus("success");
    } catch {
      setErrMsg("You seem to be offline. Check your connection and try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-[var(--good)]/30 bg-[var(--good)]/[0.06] p-7 text-center">
        <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--good)] text-white">
          <IconCheck size={20} stroke={3} />
        </span>
        <p className="font-display text-xl text-[var(--ink)]">{successTitle}</p>
        <p className="mt-2 text-[14px] text-[var(--ink-muted)]">{successBody}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate={false}>
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={`${uid}-${f.name}`} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">
            {f.label}
            {!f.required && <span className="ml-1.5 font-normal text-[var(--ink-faint)]">(optional)</span>}
          </label>

          {f.kind === "choice" ? (
            <div id={`${uid}-${f.name}`} role="group" aria-label={f.label} className="flex flex-wrap gap-2">
              {f.options.map((o) => {
                const v = values[f.name];
                const on = Array.isArray(v) ? v.includes(o) : v === o;
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(f.name, o, f.multi)}
                    className={[
                      "min-h-11 rounded-full border px-4 text-[14px] font-medium transition-colors",
                      on
                        ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]"
                        : "border-[var(--border)] bg-[var(--page)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50",
                    ].join(" ")}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          ) : f.kind === "textarea" ? (
            <textarea
              id={`${uid}-${f.name}`}
              rows={f.rows ?? 4}
              placeholder={f.placeholder}
              value={(values[f.name] as string) ?? ""}
              onChange={(e) => setValue(f.name, e.target.value)}
              className={`${inputCls} resize-none`}
            />
          ) : (
            <input
              id={`${uid}-${f.name}`}
              type={f.kind}
              inputMode={f.kind === "url" ? "url" : f.kind === "tel" ? "tel" : undefined}
              placeholder={f.placeholder}
              value={(values[f.name] as string) ?? ""}
              onChange={(e) => setValue(f.name, e.target.value)}
              className={inputCls}
            />
          )}
        </div>
      ))}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Your name</label>
          <input id={`${uid}-name`} required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Email</label>
          <input id={`${uid}-email`} required type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </div>
      </div>

      {missing && <p className="text-[14px] text-[var(--bad)]">Please answer: {missing}</p>}
      {status === "error" && (
        <p role="alert" className="text-[14px] text-[var(--bad)]">{errMsg}</p>
      )}

      <button type="submit" disabled={status === "loading"} className="btn-primary h-12 w-full text-[15px] disabled:opacity-60">
        {status === "loading" ? <IconLoader2 size={17} className="animate-spin" /> : null}
        {status === "loading" ? "Sending…" : submitLabel}
        {status !== "loading" && <IconArrowRight size={16} />}
      </button>

      {whatsappText && (
        <a
          href={waHref(whatsappText)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-2 text-[14px] text-[var(--ink-muted)] hover:text-[#25D366]"
        >
          <IconBrandWhatsapp size={17} /> Rather chat? Send this on WhatsApp instead
        </a>
      )}
    </form>
  );
}
