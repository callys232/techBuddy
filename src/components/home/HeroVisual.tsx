import { IconCheck, IconBrandWhatsapp, IconRocket } from "@tabler/icons-react";

/**
 * Product illustration for the hero, built in code (no images to load).
 * It shows the kind of thing we build — a WhatsApp ordering bot taking a
 * payment, the owner's dashboard, a deploy — and is labelled as an example,
 * not presented as a client result.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] select-none" aria-hidden>
      {/* glow behind the stack */}
      <div className="glow-orb -inset-10 opacity-70" />

      {/* bold geometric shapes peeking out around the stack */}
      <svg className="hv-depth-1 pointer-events-none absolute -inset-x-6 -inset-y-10 h-[calc(100%+80px)] w-[calc(100%+48px)] sm:-inset-x-12 sm:w-[calc(100%+96px)]" viewBox="0 0 620 600" preserveAspectRatio="none" fill="none">
        <circle className="geo-drift" cx="64" cy="300" r="70" fill="#00F0A0" />
        <rect x="470" y="-30" width="56" height="190" rx="28" fill="#2B4BFF" transform="rotate(40 498 65)" />
        <path d="M620 400v200H420a200 200 0 0 1 200-200z" fill="#FF3D8B" />
        <circle cx="590" cy="250" r="16" fill="#FFD23F" />
        <rect x="70" y="545" width="150" height="28" rx="14" fill="#8B5CFF" />
      </svg>

      {/* ── Dashboard card ─────────────────────────────────────────── */}
      <div className="hv-depth-2 relative ml-auto w-[88%] rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] backdrop-blur-xl sm:p-5 hv-float-slow">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <span className="mono-tag">example · dashboard</span>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-faint)]">Today&apos;s sales</p>
            <p className="mt-1 text-[1.65rem] font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">₦482,300</p>
          </div>
          <span className="mb-1 rounded-md bg-[var(--good)]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--good)]">+18%</span>
        </div>

        {/* bars */}
        <div className="mt-4 flex h-20 items-end gap-1.5 sm:h-24">
          {[34, 52, 41, 63, 48, 72, 58, 81, 66, 92, 74, 100].map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-t-[4px] hv-bar"
              style={{
                height: `${h}%`,
                animationDelay: `${i * 60}ms`,
                background:
                  i === 11
                    ? "linear-gradient(180deg, var(--brand), color-mix(in srgb, var(--brand) 40%, transparent))"
                    : "color-mix(in srgb, var(--ink) 12%, transparent)",
              }}
            />
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3">
          {[
            ["#1042", "WhatsApp", "₦7,000"],
            ["#1041", "Website", "₦23,500"],
          ].map(([id, ch, amt]) => (
            <div key={id} className="flex items-center justify-between text-[12px]">
              <span className="font-mono text-[var(--ink-faint)]">{id}</span>
              <span className="text-[var(--ink-muted)]">{ch}</span>
              <span className="font-mono text-[var(--ink)]">{amt}</span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--good)]/15 text-[var(--good)]">
                <IconCheck size={10} stroke={3} />
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Phone with WhatsApp bot ─────────────────────────────────── */}
      <div className="hv-depth-3 absolute -bottom-10 left-0 w-[52%] max-w-[230px] rounded-[28px] border border-[var(--border-strong)] bg-[#0B141A] p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] hv-float">
        <div className="overflow-hidden rounded-[22px] bg-[#0B141A]">
          <div className="flex items-center gap-2 bg-[#1F2C34] px-3 py-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366] text-white">
              <IconBrandWhatsapp size={14} />
            </span>
            <span className="text-[11px] font-semibold text-white">Mama Put Kitchen</span>
          </div>
          <div className="space-y-1.5 px-2.5 py-3 text-[10.5px] leading-snug">
            <p className="ml-auto w-fit max-w-[85%] rounded-lg rounded-tr-sm bg-[#005C4B] px-2 py-1.5 text-white hv-msg" style={{ animationDelay: "200ms" }}>
              2 jollof + chicken pls 🙏
            </p>
            <p className="w-fit max-w-[88%] rounded-lg rounded-tl-sm bg-[#1F2C34] px-2 py-1.5 text-[#E9EDEF] hv-msg" style={{ animationDelay: "700ms" }}>
              That&apos;s ₦7,000. Pay here 👉 <span className="text-[#53BDEB] underline">paystack.link</span>
            </p>
            <p className="w-fit max-w-[88%] rounded-lg rounded-tl-sm bg-[#1F2C34] px-2 py-1.5 text-[#E9EDEF] hv-msg" style={{ animationDelay: "1300ms" }}>
              <span className="font-semibold text-[#25D366]">✓ Paid.</span> Order #1042 is with the kitchen. ETA 25 min.
            </p>
          </div>
        </div>
      </div>

      {/* ── Payment notification ────────────────────────────────────── */}
      <div className="hv-depth-3 absolute -bottom-16 right-0 z-10 flex items-center gap-2.5 rounded-2xl border border-[#18E07A]/30 bg-[#0A2A1C] px-3 py-2.5 shadow-[0_20px_50px_-15px_rgba(24,224,122,0.45)] hv-msg sm:-right-4" style={{ animationDelay: "2300ms" }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#18E07A] text-[#052A18]">
          <IconCheck size={17} stroke={3} />
        </span>
        <span className="leading-tight">
          <span className="block text-[12px] font-semibold text-white">Payment received</span>
          <span className="block font-mono text-[11px] text-[#9BF5C4]">₦7,000 · order #1042</span>
        </span>
      </div>

      {/* ── Deploy toast ────────────────────────────────────────────── */}
      <div className="hv-depth-3 absolute -top-5 left-[6%] flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 shadow-[var(--shadow-card)] backdrop-blur-xl hv-msg" style={{ animationDelay: "1800ms" }}>
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--brand)]/15 text-[var(--brand)]">
          <IconRocket size={14} />
        </span>
        <span className="font-mono text-[11px] text-[var(--ink-muted)]">
          <span className="text-[var(--good)]">✓</span> deployed to production · 42s
        </span>
      </div>
    </div>
  );
}
