"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { DOWNTIME_BUSINESS_TYPES } from "@/mock/tools";
import { captureToolLead } from "@/lib/captureToolLead";
import { validateContact } from "@/lib/validate";
import { CurrencyApprox } from "@/components/ui/CurrencyApprox";
import { MobileResultBar } from "@/components/ui/MobileResultBar";
import { SimpleContactCapture } from "@/components/ui/SimpleContactCapture";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

function fmt(n: number) {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

export function DowntimeCostCalculator() {
  const router = useRouter();

  const [businessType, setBusinessType] = useState(DOWNTIME_BUSINESS_TYPES[0].id);
  const [monthlyRevenue, setMonthlyRevenue] = useState(5_000_000);
  const [hoursDown, setHoursDown] = useState(2);
  const [teamSize, setTeamSize] = useState(5);
  const [avgHourlyCost, setAvgHourlyCost] = useState(3_000);
  const [contact, setContact] = useState("");
  const [captured, setCaptured] = useState(false);
  const [capBusy, setCapBusy] = useState(false);

  const bt = DOWNTIME_BUSINESS_TYPES.find((b) => b.id === businessType) ?? DOWNTIME_BUSINESS_TYPES[0];
  const hourlyRevenue = monthlyRevenue / (30 * 24);
  const revenueAtRisk = hourlyRevenue * bt.revenueFactor * hoursDown;
  const teamCost = teamSize * avgHourlyCost * hoursDown;
  const total = revenueAtRisk + teamCost;

  const selectionsSummary = () => ({ businessType: bt.label, monthlyRevenue, hoursDown, teamSize, avgHourlyCost });
  const resultSummary = () => ({ revenueAtRisk: Math.round(revenueAtRisk), teamCost: Math.round(teamCost), total: Math.round(total) });
  const hasValidContact = !validateContact(contact);

  const handleSaveContact = async (value: string) => {
    setCapBusy(true);
    captureToolLead({
      tool: "downtime-cost-calculator",
      source: "email-capture",
      email: value,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    await new Promise((r) => setTimeout(r, 350));
    setCaptured(true);
    setCapBusy(false);
  };

  const handleQuote = () => {
    captureToolLead({
      tool: "downtime-cost-calculator",
      source: "quote-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    router.push(`/quote?service=${encodeURIComponent("Cloud & Scaling")}`);
  };

  const handleWhatsApp = () => {
    captureToolLead({
      tool: "downtime-cost-calculator",
      source: "whatsapp-click",
      email: hasValidContact ? contact.trim() : undefined,
      selections: selectionsSummary(),
      result: resultSummary(),
    });
    const msg = [
      `Hi TechBuddy! Downtime Cost Calculator result:`,
      `• Business type: ${bt.label}`,
      `• ${hoursDown}h of downtime costs us ~${fmt(total)} (${fmt(revenueAtRisk)} revenue + ${fmt(teamCost)} team cost).`,
      hasValidContact ? `• My Contact: ${contact.trim()}` : null,
      `I'd like to talk about reducing this risk.`,
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div>
      <MobileResultBar
        label="Outage cost"
        value={fmt(total)}
        sublabel={`for ${hoursDown}h down (${bt.label})`}
        targetId="downtime-cost-result"
        actionLabel="Reduce risk"
      />

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 items-start">
        <div className="space-y-8">
          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">1</span>
              What kind of business?
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {DOWNTIME_BUSINESS_TYPES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBusinessType(b.id)}
                  className={[
                    "rounded-xl border px-4 py-3 text-sm font-medium text-left transition-all active:scale-[0.97]",
                    businessType === b.id
                      ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
                  ].join(" ")}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">2</span>
              Monthly revenue
            </p>
            <input
              type="range"
              min={100_000}
              max={100_000_000}
              step={100_000}
              value={monthlyRevenue}
              onChange={(e) => setMonthlyRevenue(Number(e.target.value))}
              aria-label="Monthly revenue"
              className="w-full accent-[var(--brand)]"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-[var(--ink-faint)]">₦100k</span>
              <span className="font-display text-xl font-extrabold text-[var(--brand)]">{fmt(monthlyRevenue)}</span>
              <span className="text-xs text-[var(--ink-faint)]">₦100M+</span>
            </div>
          </div>

          <div>
            <p className="font-heading font-semibold text-[var(--ink)] mb-3 flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/12 text-xs font-mono font-bold text-[var(--brand)]">3</span>
              Hours of downtime
            </p>
            <input
              type="range"
              min={0.5}
              max={24}
              step={0.5}
              value={hoursDown}
              onChange={(e) => setHoursDown(Number(e.target.value))}
              aria-label="Hours of downtime"
              className="w-full accent-[var(--brand)]"
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-[var(--ink-faint)]">30 min</span>
              <span className="font-display text-xl font-extrabold text-[var(--brand)]">{hoursDown}h</span>
              <span className="text-xs text-[var(--ink-faint)]">24h</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-heading font-semibold text-sm text-[var(--ink)] mb-2">Team affected</p>
              <input
                type="number"
                min={1}
                max={200}
                value={teamSize}
                onChange={(e) => setTeamSize(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
              />
            </div>
            <div>
              <p className="font-heading font-semibold text-sm text-[var(--ink)] mb-2">Hourly cost / person (₦)</p>
              <input
                type="number"
                min={500}
                step={500}
                value={avgHourlyCost}
                onChange={(e) => setAvgHourlyCost(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--ink)]"
              />
            </div>
          </div>
        </div>

        <div id="downtime-cost-result" className="card p-5 sm:p-6 sticky top-32 scroll-mt-32 space-y-5">
          <div>
            <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em] font-semibold mb-3">
              Cost of this outage
            </p>
            <p className="font-display text-3xl font-extrabold text-[var(--ink)] leading-none mb-1">{fmt(total)}</p>
            <p className="text-xs text-[var(--ink-muted)] mt-1">for {hoursDown}h down, {bt.label.toLowerCase()}</p>
            <CurrencyApprox ngn={total} className="block text-xs text-[var(--ink-faint)] mt-1.5" />
          </div>

          <div className="space-y-2 text-xs text-[var(--ink-muted)]">
            <div className="flex justify-between">
              <span>Revenue at risk</span>
              <span>{fmt(revenueAtRisk)}</span>
            </div>
            <div className="flex justify-between">
              <span>Team productivity cost</span>
              <span>{fmt(teamCost)}</span>
            </div>
            <div className="border-t border-[var(--border)] pt-2 flex justify-between font-semibold text-[var(--ink)]">
              <span>Total</span>
              <span>{fmt(total)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <button type="button" onClick={handleQuote} className="btn-primary h-11 text-sm w-full">
              Talk to us about reliability →
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/8 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366]/15 transition-all w-full"
            >
              <IconBrandWhatsapp size={16} />
              Send result on WhatsApp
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
            Modelled estimate useful for framing reliability investment — not a live measurement of your stack.
          </p>
        </div>
      </div>
    </div>
  );
}
