"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { waHref } from "@/lib/site";
import {
  IconX,
  IconSend,
  IconRobot,
  IconBrandWhatsapp,
  IconMail,
  IconCheck,
  IconArrowRight,
} from "@tabler/icons-react";

/* ── Types ───────────────────────────────────────────────────────────────── */

interface Message {
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
}

interface QuoteSummary {
  businessNeed:        string;
  targetUser:          string;
  coreFeature:         string;
  recommendedServices: string[];
  phase1:              string[];
  phase2:              string[];
  estimatedRange:      { min: number; max: number };
  timeline:            string;
  africanContextNotes: string;
  nextStep:            string;
  /* legacy compat */
  notes?:              string;
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */

const SCOPE_RE = /---SCOPE_START---\s*([\s\S]*?)\s*---SCOPE_END---/;
const MARKERS = ["---SCOPE_START---", "---QUOTE_START---", "---CUT_OFF---"];

/** What the visitor should see while a reply streams: everything before the
 *  hidden data block, without a half-arrived marker at the very end. */
function visibleText(buffer: string): string {
  let out = buffer;
  for (const m of MARKERS) {
    const i = out.indexOf(m);
    if (i >= 0) out = out.slice(0, i);
  }
  for (const m of MARKERS) {
    for (let k = m.length - 1; k >= 3; k--) {
      if (out.endsWith(m.slice(0, k))) { out = out.slice(0, -k); break; }
    }
  }
  return out.trimEnd();
}
/* Keep backward-compat with old QUOTE format */
const QUOTE_RE = /---QUOTE_START---\s*([\s\S]*?)\s*---QUOTE_END---/;

/** The scope comes from the model, so check its shape before showing it:
 *  a missing or garbled price range hides the card instead of showing "NaN". */
function checkQuote(q: QuoteSummary | null): QuoteSummary | null {
  if (!q || typeof q !== "object") return null;
  const min = Number(q.estimatedRange?.min);
  const max = Number(q.estimatedRange?.max);
  if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max <= 0) return null;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    ...q,
    businessNeed: str(q.businessNeed),
    targetUser: str(q.targetUser),
    coreFeature: str(q.coreFeature),
    recommendedServices: list(q.recommendedServices),
    phase1: list(q.phase1),
    phase2: list(q.phase2),
    estimatedRange: { min: Math.min(min, max), max: Math.max(min, max) },
    timeline: str(q.timeline),
    africanContextNotes: str(q.africanContextNotes),
    nextStep: str(q.nextStep),
  };
}

function parseScope(text: string): { clean: string; quote: QuoteSummary | null } {
  const r = parseScopeRaw(text);
  return { clean: r.clean, quote: checkQuote(r.quote) };
}

function parseScopeRaw(text: string): { clean: string; quote: QuoteSummary | null } {
  const scopeMatch = SCOPE_RE.exec(text);
  if (scopeMatch) {
    try {
      const quote = JSON.parse(scopeMatch[1]) as QuoteSummary;
      return { clean: text.replace(SCOPE_RE, "").trim(), quote };
    } catch {
      return { clean: text, quote: null };
    }
  }
  const quoteMatch = QUOTE_RE.exec(text);
  if (quoteMatch) {
    try {
      const raw = JSON.parse(quoteMatch[1]) as Omit<QuoteSummary, "targetUser" | "coreFeature" | "phase1" | "phase2" | "africanContextNotes" | "nextStep"> & { notes?: string };
      const quote: QuoteSummary = {
        ...raw,
        targetUser:          "",
        coreFeature:         "",
        phase1:              raw.recommendedServices ?? [],
        phase2:              [],
        africanContextNotes: raw.notes ?? "",
        nextStep:            "Book a discovery call",
      };
      return { clean: text.replace(QUOTE_RE, "").trim(), quote };
    } catch {
      return { clean: text, quote: null };
    }
  }
  return { clean: text, quote: null };
}

function fmt(n: number) {
  return n >= 1_000_000
    ? `₦${(n / 1_000_000).toFixed(1)}M`
    : `₦${(n / 1_000).toFixed(0)}k`;
}

function buildWaText(q: QuoteSummary) {
  const phase1Lines = q.phase1.length
    ? `\n\n📋 *Phase 1:*\n${q.phase1.map((f) => `• ${f}`).join("\n")}`
    : "";
  const phase2Lines = q.phase2.length
    ? `\n\n🔜 *Phase 2:*\n${q.phase2.map((f) => `• ${f}`).join("\n")}`
    : "";

  const lines = [
    `Hi TechBuddy! Here's my project brief:\n`,
    `💼 *Need:* ${q.businessNeed}`,
    q.targetUser ? `👤 *For:* ${q.targetUser}` : "",
    q.coreFeature ? `⚡ *Core feature:* ${q.coreFeature}` : "",
    `\n🛠️ *Services:*\n${q.recommendedServices.map((s) => `• ${s}`).join("\n")}`,
    phase1Lines,
    phase2Lines,
    `\n💰 *Estimate:* ${fmt(q.estimatedRange.min)} – ${fmt(q.estimatedRange.max)}`,
    `⏱️ *Timeline:* ${q.timeline}`,
    q.africanContextNotes ? `\n📝 *Notes:* ${q.africanContextNotes}` : "",
    `\nI'd love to discuss this further!`,
  ].filter(Boolean).join("\n");

  return waHref(lines);
}

function buildQuoteFormUrl(q: QuoteSummary) {
  const params = new URLSearchParams({
    need:      q.businessNeed,
    user:      q.targetUser ?? "",
    feature:   q.coreFeature ?? "",
    services:  q.recommendedServices.join(", "),
    min:       String(q.estimatedRange.min),
    max:       String(q.estimatedRange.max),
    timeline:  q.timeline,
  });
  return `/quote?${params.toString()}`;
}

type Stage = "Discovery" | "Scoping" | "Estimating" | "Done";

function getStage(messageCount: number, hasScope: boolean): Stage {
  if (hasScope)          return "Done";
  if (messageCount >= 5) return "Estimating";
  if (messageCount >= 3) return "Scoping";
  return "Discovery";
}

const STAGE_COLORS: Record<Stage, string> = {
  Discovery:  "text-sky-400",
  Scoping:    "text-violet-400",
  Estimating: "text-amber-400",
  Done:       "text-emerald-400",
};

const STAGE_DOT_BG: Record<Stage, string> = {
  Discovery:  "bg-sky-400",
  Scoping:    "bg-violet-400",
  Estimating: "bg-amber-400",
  Done:       "bg-emerald-400",
};

const STAGE_DOTS: Record<Stage, number> = {
  Discovery:  1,
  Scoping:    2,
  Estimating: 3,
  Done:       4,
};

/* ── Component ───────────────────────────────────────────────────────────── */

const GREETING: Message = {
  role: "assistant",
  content:
    "Hi! I'm TechBuddy's AI scoping assistant 🎯 A person on the team reads every scope you send.\n\nTell me: what problem are you trying to solve for your customers? (Don't tell me the solution yet — start with the problem.)",
};


export function AgentWidget() {
  const [open,      setOpen]      = useState(false);
  const [messages,  setMessages]  = useState<Message[]>([GREETING]);
  const [input,     setInput]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [quote,     setQuote]     = useState<QuoteSummary | null>(null);
  const [contact,   setContact]   = useState({ name: "", email: "", phone: "" });
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sendError, setSendError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  /* User message count (excludes greeting) */
  const userMsgCount = messages.filter((m) => m.role === "user").length;
  const stage        = getStage(userMsgCount, !!quote);

  /* Open widget on custom event dispatched from navbar */
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-agent-widget", handler);
    return () => window.removeEventListener("open-agent-widget", handler);
  }, []);

  /* Escape closes; on phones the sheet covers the page, so stop it scrolling behind. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const prev = document.body.style.overflow;
    if (mobile) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  /* Scroll to bottom on new messages */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* Focus input when widget opens */
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
  }, [open]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const history = [...messages, userMsg].filter((m) => !m.pending);

    setMessages((prev) => [...prev, userMsg, { role: "assistant", content: "", pending: true }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agent/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (res.status === 503) throw new Error("unavailable");
      if (res.status === 429) throw new Error("busy");
      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   buffer  = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const shown = visibleText(buffer);
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: shown, pending: !shown };
          return next;
        });
      }

      /* Parse scope out of final buffer */
      const { clean, quote: parsedQuote } = parseScope(buffer);
      const cutOff = buffer.includes("---CUT_OFF---") || (buffer.includes("---SCOPE_START---") && !parsedQuote);
      setMessages((prev) => {
        const next = [...prev];
        const text = parsedQuote ? visibleText(clean) : visibleText(buffer);
        next[next.length - 1] = {
          role: "assistant",
          content: cutOff
            ? `${text}${text ? "\n\n" : ""}My summary got cut off. Reply "summary" and I'll send it again.`
            : text || "Sorry, I didn't get that. Could you say it another way?",
        };
        return next;
      });
      if (parsedQuote) setQuote(parsedQuote);
    } catch (err) {
      const kind = err instanceof Error ? err.message : "";
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role:    "assistant",
          content: kind === "unavailable"
            ? "I'm not available right now. Message us on WhatsApp and a person will help you scope this."
            : kind === "busy"
            ? "You're typing faster than I can think! Give it a minute, then send that again."
            : "Sorry, I lost my connection. Please try again, or chat with us on WhatsApp.",
        };
        return next;
      });
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const sendBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quote || sendState === "sending") return;
    if (contact.name.trim().length < 2) { setSendState("error"); setSendError("Please add your name."); return; }
    if (!contact.email.trim() && !contact.phone.trim()) { setSendState("error"); setSendError("Add an email or WhatsApp number so we can reply."); return; }
    setSendState("sending");
    setSendError("");
    try {
      const res = await fetch("/api/agent/brief", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          ...contact,
          scope: quote,
          notes: messages.filter((m) => m.role === "user").map((m) => m.content).slice(-10),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "We couldn't send this. Try WhatsApp instead.");
      setSendState("sent");
    } catch (err) {
      setSendState("error");
      setSendError(err instanceof Error ? err.message : "We couldn't send this. Try WhatsApp instead.");
    }
  };

  return (
    <>
      {/* ── Floating trigger button ──────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open project scoping assistant"
        className="fixed bottom-4 right-4 z-50 hidden md:flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--page)] hover:scale-105 active:scale-95 transition-transform"
      >
        <span className="absolute inset-0 rounded-full bg-[var(--brand)] animate-ping opacity-25" />
        {open ? <IconX size={22} /> : <IconRobot size={22} />}
      </button>

      {/* ── Chat panel ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0  }}
            exit={{   opacity: 0, y: 24  }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Project scoping assistant"
            // Phones: a full-height sheet (dvh shrinks with the keyboard). Desktop: a floating card.
            className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-[var(--page)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] md:inset-auto md:bottom-20 md:right-4 md:h-auto md:max-h-[min(600px,calc(100dvh-7rem))] md:w-[400px] md:rounded-[24px] md:border md:border-[var(--border)] md:bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] md:p-0 md:shadow-[0_24px_60px_rgba(0,0,0,0.4)] md:backdrop-blur-md"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border)] shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand)]/15">
                <IconRobot size={17} className="text-[var(--brand)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-semibold text-[var(--ink)] text-sm leading-none">
                  Project Scoping Assistant
                  <span className="ml-1.5 rounded bg-[var(--brand)]/15 px-1.5 py-0.5 align-middle font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--brand)]">AI</span>
                </p>

                {/* Progress indicator */}
                <div className="flex items-center gap-1.5 mt-1">
                  {(["Discovery", "Scoping", "Estimating", "Done"] as Stage[]).map((s, idx) => {
                    const active  = STAGE_DOTS[stage] > idx;
                    const current = stage === s;
                    return (
                      <span
                        key={s}
                        className={[
                          "h-1 rounded-full transition-all duration-500",
                          current ? "w-8" : "w-2",
                          active
                            ? current
                              ? STAGE_DOT_BG[stage]
                              : "bg-[var(--brand)]/40"
                            : "bg-[var(--ink)]/10",
                        ].join(" ")}
                      />
                    );
                  })}
                  <span className={`font-mono text-[9px] ml-0.5 ${STAGE_COLORS[stage]}`}>
                    {stage}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-[var(--ink-faint)] hover:bg-[var(--surface)] hover:text-[var(--ink)] transition-colors"
              >
                <IconX size={15} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={[
                      "max-w-[82%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap",
                      msg.role === "user"
                        ? "bg-[var(--brand)] text-[var(--page)] rounded-br-sm"
                        : "bg-[var(--surface)] text-[var(--ink)] rounded-bl-sm border border-[var(--border)]",
                      msg.pending ? "opacity-60" : "",
                    ].join(" ")}
                  >
                    {msg.pending && !msg.content ? (
                      <span className="flex gap-1 items-center py-0.5">
                        {[0, 1, 2].map((d) => (
                          <span
                            key={d}
                            className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]/40 animate-bounce"
                            style={{ animationDelay: `${d * 150}ms` }}
                          />
                        ))}
                      </span>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}

              {/* Scope card */}
              {quote && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-[var(--brand)]/40 bg-[var(--brand)]/5 p-4 space-y-3"
                >
                  {/* Label */}
                  <p className="font-mono text-[var(--brand)] text-[10px] uppercase tracking-[0.2em]">
                    Project Scope
                  </p>

                  {/* Business need headline */}
                  <p className="text-[14px] text-[var(--ink)] leading-snug font-bold">
                    {quote.businessNeed}
                  </p>

                  {/* Target user + core feature */}
                  {quote.targetUser && (
                    <p className="text-[12px] text-[var(--ink)]/70 leading-snug">
                      <span className="text-[var(--ink-faint)]">For: </span>
                      {quote.targetUser}
                    </p>
                  )}
                  {quote.coreFeature && (
                    <p className="text-[12px] text-[var(--ink)]/70 leading-snug">
                      <span className="text-[var(--ink-faint)]">Core: </span>
                      {quote.coreFeature}
                    </p>
                  )}

                  {/* Phase 1 */}
                  {quote.phase1.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--ink-faint)] mb-1">
                        Phase 1 — Build first
                      </p>
                      {quote.phase1.map((f) => (
                        <div key={f} className="flex items-start gap-2 text-[12px] text-[var(--ink)]/80">
                          <IconCheck size={11} className="text-sky-400 shrink-0 mt-0.5" />
                          {f}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Phase 2 */}
                  {quote.phase2.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-mono text-[9px] uppercase tracking-widest text-[var(--ink-faint)] mb-1">
                        Coming next — Phase 2
                      </p>
                      {quote.phase2.map((f) => (
                        <div key={f} className="flex items-start gap-2 text-[12px] text-[var(--ink-faint)]">
                          <IconCheck size={11} className="text-[var(--ink-faint)] shrink-0 mt-0.5" />
                          {f}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* African context notes */}
                  {quote.africanContextNotes && (
                    <p className="text-[11px] text-amber-400/80 leading-relaxed border-l-2 border-amber-400/30 pl-2">
                      {quote.africanContextNotes}
                    </p>
                  )}

                  {/* Estimate + timeline */}
                  <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]">
                    <span className="font-display text-lg font-extrabold text-[var(--brand)]">
                      {fmt(quote.estimatedRange.min)} – {fmt(quote.estimatedRange.max)}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-faint)]">{quote.timeline}</span>
                  </div>
                  <p className="text-[10.5px] leading-snug text-[var(--ink-faint)]">
                    Rough AI estimate, not a quote. The team confirms the price and timeline after a short call.
                  </p>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 pt-1">
                    {/* Send to the team: needs a way to reply */}
                    {sendState === "sent" ? (
                      <p className="flex items-start gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-[12px] text-emerald-400">
                        <IconCheck size={14} className="mt-0.5 shrink-0" />
                        Sent. We&apos;ll get back to you {contact.email ? `at ${contact.email}` : "on WhatsApp"} soon.
                      </p>
                    ) : (
                      <form onSubmit={sendBrief} noValidate className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--page)]/40 p-3">
                        <p className="text-[12px] font-semibold text-[var(--ink)]">Send this to the team</p>
                        <input
                          aria-label="Your name" placeholder="Your name" autoComplete="name"
                          value={contact.name} onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                          className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <input
                            aria-label="Email" type="email" placeholder="Email" autoComplete="email"
                            value={contact.email} onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
                          />
                          <input
                            aria-label="WhatsApp number" type="tel" placeholder="or WhatsApp no." autoComplete="tel"
                            value={contact.phone} onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                            className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
                          />
                        </div>
                        {sendState === "error" && <p className="text-[11.5px] text-rose-400">{sendError}</p>}
                        <button
                          type="submit" disabled={sendState === "sending"}
                          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--brand)]/50 text-[12px] font-semibold text-[var(--brand)] hover:bg-[var(--brand)]/10 disabled:opacity-50 transition-colors"
                        >
                          <IconMail size={14} /> {sendState === "sending" ? "Sending…" : "Send to TechBuddy"}
                        </button>
                      </form>
                    )}

                    <a
                      href={buildWaText(quote)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-9 items-center justify-center gap-1.5 rounded-full bg-emerald-500 text-white text-[12px] font-semibold hover:bg-emerald-600 transition-colors active:scale-95"
                    >
                      <IconBrandWhatsapp size={14} />
                      Or send it on WhatsApp
                    </a>

                    {/* Start quote form CTA */}
                    <a
                      href={buildQuoteFormUrl(quote)}
                      className="flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[var(--brand)] text-[var(--page)] text-[12px] font-semibold hover:opacity-90 transition-opacity active:scale-95"
                    >
                      Start quote form
                      <IconArrowRight size={13} />
                    </a>
                  </div>
                </motion.div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div className="shrink-0 border-t border-[var(--border)] px-4 py-3 flex gap-2 items-center">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
                placeholder={loading ? "Thinking…" : "Describe your problem…"}
                className="flex-1 bg-[var(--surface)] rounded-full px-4 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] border border-[var(--border)] focus:border-[var(--brand)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]/20 transition-colors disabled:opacity-40"
              />
              <button
                type="button"
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand)] text-[var(--page)] disabled:opacity-30 hover:opacity-90 active:scale-90 transition-all"
              >
                <IconSend size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
