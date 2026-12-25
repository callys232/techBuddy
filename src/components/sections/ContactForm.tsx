"use client";

import { useId, useState } from "react";
import { serverError } from "@/lib/validate";

type Status = "idle" | "loading" | "success" | "error";

const labelCls = "mb-1.5 block text-[14px] font-semibold text-[var(--ink)]";

const DEPARTMENTS = [
  { value: "sales", label: "A new project" },
  { value: "technical", label: "Help with an existing product" },
  { value: "partnerships", label: "Partnership" },
  { value: "support", label: "Support for something we built" },
  { value: "press", label: "Press" },
];

export function ContactForm({
  initialDepartment = "",
  initialMessage = "",
}: { initialDepartment?: string; initialMessage?: string } = {}) {
  const [form, setForm] = useState({ name: "", email: "", department: initialDepartment, message: initialMessage });
  const [status, setStatus] = useState<Status>("idle");
  const uid = useId();
  const [errMsg, setErrMsg] = useState("");

  const set = (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.department) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) { setErrMsg(await serverError(res)); setStatus("error"); return; }
      setStatus("success");
      setForm({ name: "", email: "", department: "", message: "" });
    } catch {
      setErrMsg("You seem to be offline. Check your connection and try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--brand)]/40 bg-[var(--brand)]/5 p-8 text-center">
        <p className="font-display text-xl font-bold text-[var(--ink)] mb-2">Message sent!</p>
        <p className="text-sm text-[var(--ink)]/60 mb-5">We&apos;ll reply within 24 hours.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-sm font-semibold text-[var(--brand)] hover:underline"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={labelCls}>Your name</label>
          <input id={`${uid}-name`} required autoComplete="name" value={form.name} onChange={set("name")} type="text"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors" />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={labelCls}>Email</label>
          <input id={`${uid}-email`} required autoComplete="email" inputMode="email" value={form.email} onChange={set("email")} type="email"
            placeholder="you@company.com" className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors" />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-dept`} className={labelCls}>What&apos;s this about?</label>
        <select id={`${uid}-dept`} required value={form.department} onChange={set("department")}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none transition-colors">
          <option value="">Choose one</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${uid}-msg`} className={labelCls}>Your message</label>
        <textarea id={`${uid}-msg`} required value={form.message} onChange={set("message")} rows={5}
          placeholder="What's slowing you down? A few lines is plenty."
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none transition-colors resize-none" />
      </div>

      {status === "error" && (
        <p role="alert" className="text-sm text-red-400">{errMsg}</p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full h-12 rounded-full bg-[var(--brand)] font-semibold text-[var(--page)] hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
      >
        {status === "loading" ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
