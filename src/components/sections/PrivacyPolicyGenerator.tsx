"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { IconCheck, IconCopy, IconDownload } from "@tabler/icons-react";
import { buildPolicy, DATA_TYPES, policyToText, PURPOSES, SERVICES, type PolicyInput } from "@/lib/privacyPolicy";
import { Toggle } from "@/components/tools/MoneyInput";

const START: PolicyInput = {
  business: "", website: "", email: "", address: "", dpo: "",
  data: ["contact", "payment", "usage"], purposes: ["orders", "support", "legal"], services: ["paystack", "hosting"],
  cookies: true, children: false, retentionYears: 6,
};

const field = "h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none";

function TextField({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-semibold text-[var(--ink)]">{label}</label>
      <input id={id} type={type} value={value} maxLength={160} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={field} />
    </div>
  );
}

function Checklist({ legend, options, selected, onChange }: { legend: string; options: readonly { id: string; label: string }[]; selected: string[]; onChange: (ids: string[]) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[14px] font-semibold text-[var(--ink)]">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <label key={o.id} className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[var(--border)] px-3 py-2.5 text-[13.5px] text-[var(--ink)] hover:border-[var(--brand)]/50">
            <input type="checkbox" className="mt-0.5 accent-[var(--brand)]" checked={selected.includes(o.id)}
              onChange={(e) => onChange(e.target.checked ? [...selected, o.id] : selected.filter((x) => x !== o.id))} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const noSubscribe = () => () => {};
const readToday = () => new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });

export function PrivacyPolicyGenerator() {
  const [form, setForm] = useState<PolicyInput>(START);
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof PolicyInput>(k: K) => (v: PolicyInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  // The visitor's date, read on the client so server and browser agree.
  const today = useSyncExternalStore(noSubscribe, readToday, () => "[date]");

  const sections = buildPolicy(form, today);

  const copy = async () => {
    const text = policyToText(sections, false);
    try { await navigator.clipboard.writeText(text); } catch { return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    const blob = new Blob([policyToText(sections, true)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "privacy-policy.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_1fr] [&>*]:min-w-0">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Business name" value={form.business} onChange={set("business")} placeholder="Ada's Kitchen Ltd" />
          <TextField label="Website or app" value={form.website} onChange={set("website")} placeholder="adaskitchen.ng" />
          <TextField label="Privacy contact email" type="email" value={form.email} onChange={set("email")} placeholder="privacy@…" />
          <TextField label="Business address (optional)" value={form.address} onChange={set("address")} />
          <div className="sm:col-span-2">
            <TextField label="Data Protection Officer (optional)" value={form.dpo} onChange={set("dpo")} placeholder="Name, if you've appointed one" />
          </div>
        </div>
        <Checklist legend="What personal data do you collect?" options={DATA_TYPES} selected={form.data} onChange={set("data")} />
        <Checklist legend="What do you use it for?" options={PURPOSES} selected={form.purposes} onChange={set("purposes")} />
        <Checklist legend="Who helps you handle it?" options={SERVICES} selected={form.services} onChange={set("services")} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Toggle label="Our website uses cookies" hint="Including analytics or ad pixels." checked={form.cookies} onChange={set("cookies")} />
          <Toggle label="We serve people under 18" hint="Adds the parental-consent section." checked={form.children} onChange={set("children")} />
        </div>
        <div>
          <label htmlFor="retention" className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Keep data for up to {form.retentionYears} year{form.retentionYears === 1 ? "" : "s"} after the last contact</label>
          <input id="retention" type="range" min={1} max={10} value={form.retentionYears} onChange={(e) => set("retentionYears")(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          <p className="mt-1 text-[12.5px] text-[var(--ink-faint)]">Tax and accounting records often need keeping for six years.</p>
        </div>
      </div>

      <div className="space-y-3 lg:sticky lg:top-24">
        <div className="flex gap-2">
          <button type="button" onClick={copy} className="btn-primary h-11 flex-1 text-[14px]">
            {copied ? <><IconCheck size={16} /> Copied</> : <><IconCopy size={16} /> Copy text</>}
          </button>
          <button type="button" onClick={download} className="btn-ghost h-11 flex-1 text-[14px]"><IconDownload size={16} /> Download</button>
        </div>
        <article className="card max-h-[70vh] overflow-y-auto p-6 text-[14px] leading-relaxed text-[var(--ink-muted)]" aria-label="Your privacy policy preview">
          {sections.map((s, i) => (
            <section key={s.heading} className="mb-5">
              {i === 0 ? <p className="mb-2 font-display text-xl font-bold text-[var(--ink)]">{s.heading}</p> : <p className="mb-1.5 font-semibold text-[var(--ink)]">{s.heading}</p>}
              {s.paragraphs.map((p) => <p key={p} className="mb-2">{p}</p>)}
              {s.bullets && s.bullets.length > 0 && <ul className="list-disc space-y-1 pl-5">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
            </section>
          ))}
        </article>
        <p className="text-[12.5px] text-[var(--ink-faint)]">
          A starting point, not legal advice. Have it checked if you handle sensitive data or process data at scale, and{" "}
          <Link href="/tools/ndpr-checker" className="text-[var(--brand)] hover:underline">check the rest of your compliance</Link>.
        </p>
      </div>
    </div>
  );
}
