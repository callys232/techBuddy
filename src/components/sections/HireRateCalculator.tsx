"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { HIRE_ROLES, HIRE_SENIORITY, HIRE_RATE_BANDS } from "@/mock/tools";
import { captureToolLead } from "@/lib/captureToolLead";
import { validateContact } from "@/lib/validate";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { MobileResultBar } from "@/components/ui/MobileResultBar";
import { SimpleContactCapture } from "@/components/ui/SimpleContactCapture";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

function fmt(n: number) {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

export function HireRateCalculator() {
  const router = useRouter();

  const [role, setRole] = useState(HIRE_ROLES[0].id);
  const [seniority, setSeniority] = useState(HIRE_SENIORITY[1].id);
  const [contact, setContact] = useState("");
  const [captured, setCaptured] = useState(false);
  const [capBusy, setCapBusy] = useState(false);

  const roleObj = HIRE_ROLES.find((r) => r.id === role) ?? HIRE_ROLES[0];
  const seniorityObj = HIRE_SENIORITY.find((s) => s.id === seniority) ?? HIRE_SENIORITY[1];
  const [min, max] = HIRE_RATE_BANDS[role]?.[seniority] ?? [0, 0];
  const annualMin = min * 12;
  const annualMax = max * 12;

  const selectionsSummary = () => ({ role: roleObj.label, seniority: seniorityObj.label });
  const resultSummary = () => ({ min, max, annualMin, annualMax });
  const hasValidContact = !validateContact(contact);

  const handleSaveContact = async (value: string) => {
    setCapBusy(true);
    captureToolLead({
      tool: "hire-rate-calculator",
      source: "email-capture",
      email: value,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    await new Promise((r) => setTimeout(r, 350));
    setCaptured(true);
    setCapBusy(false);
  };

  const handleTalent = () => {
    captureToolLead({
      tool: "hire-rate-calculator",
      source: "quote-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    router.push("/talent");
  };

  const handleWhatsApp = () => {
    captureToolLead({
      tool: "hire-rate-calculator",
      source: "whatsapp-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    const msg = [
      `Hi TechBuddy! Hire Rate Calculator result:`,
      `• ${seniorityObj.label} ${roleObj.label}: ${fmt(min)} – ${fmt(max)}/month`,
      hasValidContact ? `• My Contact: ${contact.trim()}` : null,
      `I'd like to talk about hiring through your talent network.`,
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div>
      <MobileResultBar
        label="Monthly rate"
        value={`${fmt(min)} – ${fmt(max)}`}
        sublabel={`${seniorityObj.label} ${roleObj.label}`}
        targetId="hire-rate-result"
        actionLabel="Hire talent"
      />

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 items-start">
        <div className="space-y-8">
          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">1</span>
              Choose role
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {HIRE_ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={[
                    "rounded-xl border px-3.5 py-3 text-sm font-medium text-left transition-all active:scale-[0.97]",
                    role === r.id
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                  ].join(" ")}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">2</span>
              Experience level
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {HIRE_SENIORITY.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeniority(s.id)}
                  className={[
                    "rounded-xl border px-3 py-3 text-xs font-medium text-left transition-all",
                    seniority === s.id
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/40",
                  ].join(" ")}
                >
                  {s.label}
                  <span className="block text-[10px] mt-1 opacity-70">{s.yearsRange}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div id="hire-rate-result" className="card p-5 sm:p-6 sticky top-32 scroll-mt-32 space-y-5">
          <div>
            <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em] font-semibold mb-3">
              Typical monthly rate
            </p>
            <p className="font-display text-2xl font-extrabold text-[var(--ink)] leading-none mb-1">{fmt(min)}</p>
            <p className="font-display text-lg text-[var(--ink-muted)]">– {fmt(max)}</p>
            <CurrencyApprox ngn={min} ngnMax={max} className="block text-xs text-[var(--ink-faint)] mt-1.5" />
          </div>

          <div className="space-y-2 text-xs text-[var(--ink-muted)]">
            <div className="flex justify-between">
              <span>{seniorityObj.label} {roleObj.label}</span>
              <span>{seniorityObj.yearsRange}</span>
            </div>
            <div className="border-t border-[var(--border)] pt-2 flex justify-between font-semibold text-[var(--ink)]">
              <span>Annual equivalent</span>
              <span>{fmt(annualMin)} – {fmt(annualMax)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <button type="button" onClick={handleTalent} className="btn-primary h-11 text-sm w-full">
              Browse our talent network →
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/8 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366]/15 transition-all w-full"
            >
              <IconBrandWhatsapp size={16} />
              Ask about hiring on WhatsApp
            </button>
          </div>

          <SimpleContactCapture
            value={contact}
            onChange={setContact}
            onSubmit={handleSaveContact}
            captured={captured}
            busy={capBusy}
          />

          <p className="text-[11px] text-[var(--ink-faint)] leading-relaxed">
            General Lagos/Abuja market estimate (2026). Offers vary by company stage and currency.
          </p>
        </div>
      </div>
    </div>
  );
}
