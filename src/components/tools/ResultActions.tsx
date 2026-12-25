"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowRight,
  IconBrandWhatsapp,
  IconBrandX,
  IconBrandLinkedin,
  IconCheck,
  IconLink,
  IconMail,
  IconRefresh,
  IconShare2,
} from "@tabler/icons-react";
import { captureToolLead, submitToolLead, type ToolSlug } from "@/lib/captureToolLead";
import { resultPath } from "@/lib/toolShare";
import { validateEmail } from "@/lib/validate";

export interface NextStep {
  label: string;
  href: string;
  /** Short line under the label. */
  hint?: string;
}

interface ResultActionsProps {
  tool: ToolSlug;
  /** The answers that reproduce this result; encoded into the share link. */
  answers: unknown;
  /** One line for share text, e.g. "My PMF score: 62/100". */
  shareText: string;
  /** What the lead email and team alert show. */
  summary: Record<string, unknown>;
  selections?: Record<string, unknown>;
  /** The main next step — usually a prefilled quote. */
  primary: NextStep;
  /** Other tools that continue from here, with answers carried over. */
  next?: NextStep[];
  onReset?: () => void;
}

/**
 * The block every tool result ends with: share the result, optionally email
 * it, and one clear next step. The result itself is always shown first and
 * never waits on an email address.
 */
export function ResultActions({ tool, answers, shareText, summary, selections = {}, primary, next = [], onReset }: ResultActionsProps) {
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribe, setSubscribe] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const link = () => `${window.location.origin}${resultPath(tool, answers)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", link());
    }
  };

  const nativeShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareText, text: shareText, url: link() });
        return;
      } catch {
        /* cancelled — fall through to copy */
      }
    }
    copy();
  };

  const open = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
  const shareWhatsApp = () => open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${link()}`)}`);
  const shareX = () => open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(link())}`);
  const shareLinkedIn = () => open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link())}`);

  const [sending, setSending] = useState(false);
  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    setEmailError(err);
    if (err || sending) return;
    setSending(true);
    const { emailed } = await submitToolLead({
      tool,
      source: "email-capture",
      email,
      subscribe,
      selections,
      result: { ...summary, link: link() },
    });
    setSending(false);
    if (emailed) setSent(true);
    else setEmailError("We couldn't email it right now. Copy the link above instead, or try again later.");
  };

  const onPrimary = () => {
    captureToolLead({ tool, source: "quote-click", selections, result: summary });
  };

  const shareBtn =
    "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-strong)] px-4 text-[13px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]";

  return (
    <div className="space-y-4">
      {/* Next step */}
      <div className="wash p-6 sm:p-7" style={{ ["--tint" as string]: "var(--brand)" }}>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--brand)]">Next step</p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-semibold text-[var(--ink)]">{primary.label}</p>
            {primary.hint && <p className="mt-1 text-[14px] text-[var(--ink-muted)]">{primary.hint}</p>}
          </div>
          <Link href={primary.href} onClick={onPrimary} className="btn-primary h-12 shrink-0 px-6 text-[14px]">
            Continue <IconArrowRight size={15} />
          </Link>
        </div>
        {next.length > 0 && (
          <div className="mt-5 grid gap-2 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
            {next.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-4 py-3 text-[14px] transition-colors hover:border-[var(--brand)]"
              >
                <span>
                  <span className="block font-medium text-[var(--ink)]">{n.label}</span>
                  {n.hint && <span className="block text-[12.5px] text-[var(--ink-faint)]">{n.hint}</span>}
                </span>
                <IconArrowRight size={15} className="shrink-0 text-[var(--ink-faint)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--brand)]" />
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Share */}
        <div className="card-quiet p-6">
          <p className="flex items-center gap-2 font-semibold text-[var(--ink)]">
            <IconShare2 size={17} className="text-[var(--brand)]" /> Share this result
          </p>
          <p className="mt-1 text-[13.5px] text-[var(--ink-muted)]">The link opens your exact result. No account needed.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className={shareBtn}>
              {copied ? <IconCheck size={15} className="text-[var(--good)]" /> : <IconLink size={15} />}
              {copied ? "Copied" : "Copy link"}
            </button>
            <button type="button" onClick={shareWhatsApp} className={shareBtn} aria-label="Share on WhatsApp">
              <IconBrandWhatsapp size={16} /> <span className="sm:hidden lg:inline">WhatsApp</span>
            </button>
            <button type="button" onClick={shareX} className={shareBtn} aria-label="Share on X">
              <IconBrandX size={15} />
            </button>
            <button type="button" onClick={shareLinkedIn} className={shareBtn} aria-label="Share on LinkedIn">
              <IconBrandLinkedin size={16} />
            </button>
            <button type="button" onClick={nativeShare} className={`${shareBtn} md:hidden`} aria-label="More sharing options">
              <IconShare2 size={15} />
            </button>
          </div>
        </div>

        {/* Email — optional */}
        <div className="card-quiet p-6">
          <p className="flex items-center gap-2 font-semibold text-[var(--ink)]">
            <IconMail size={17} className="text-[var(--brand)]" /> Email me a copy
          </p>
          {sent ? (
            <p className="mt-3 flex items-start gap-2 text-[14px] text-[var(--ink-muted)]">
              <IconCheck size={16} className="mt-0.5 shrink-0 text-[var(--good)]" />
              On its way to {email}. It includes a link back to this result.
            </p>
          ) : (
            <form onSubmit={sendEmail} noValidate className="mt-1">
              <p className="text-[13.5px] text-[var(--ink-muted)]">Optional. Handy if you want to come back to it later.</p>
              <div className="mt-4 flex gap-2">
                <label htmlFor={`${tool}-email`} className="sr-only">Email address</label>
                <input
                  id={`${tool}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(validateEmail(e.target.value)); }}
                  placeholder="you@company.com"
                  aria-invalid={!!emailError}
                  className="h-11 min-w-0 flex-1 rounded-full border border-[var(--border-strong)] bg-transparent px-4 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
                />
                <button type="submit" disabled={sending} className="btn-ghost h-11 shrink-0 px-5 text-[13px] disabled:opacity-60">{sending ? "Sending…" : "Send"}</button>
              </div>
              {emailError && <p className="mt-2 text-[12.5px] text-rose-400">{emailError}</p>}
              <label className="mt-3 flex cursor-pointer items-start gap-2 text-[12.5px] text-[var(--ink-faint)]">
                <input type="checkbox" checked={subscribe} onChange={(e) => setSubscribe(e.target.checked)} className="mt-0.5 accent-[var(--brand)]" />
                Also send me new guides when they come out (optional)
              </label>
            </form>
          )}
        </div>
      </div>

      {onReset && (
        <div className="text-center">
          <button type="button" onClick={onReset} className="inline-flex min-h-11 items-center gap-2 text-[13px] text-[var(--ink-faint)] hover:text-[var(--ink)]">
            <IconRefresh size={14} /> Start again
          </button>
        </div>
      )}
    </div>
  );
}
