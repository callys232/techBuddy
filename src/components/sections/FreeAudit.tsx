"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  IconAlertCircle, IconAlertTriangle, IconArrowRight, IconCheck, IconChevronDown, IconDeviceDesktop,
  IconDeviceMobile, IconLoader2, IconRefresh, IconSearch, IconUser, IconX,
} from "@tabler/icons-react";
import type { AuditFinding, AuditReport } from "@/lib/audit/engine";
import type { Rating, SpeedResult, Strategy } from "@/lib/audit/pagespeed";
import { ResultActions } from "@/components/tools/ResultActions";
import { quoteHref } from "@/lib/toolShare";
import { FreeAuditForm } from "@/components/sections/FreeAuditForm";

const CATEGORY_LABEL: Record<AuditFinding["category"], string> = {
  security: "Security",
  seo: "Search & sharing",
  performance: "Speed",
  "best-practices": "Works for everyone",
};

const STEPS = ["Opening your site", "Checking security and SSL", "Reading titles, previews and headings", "Testing links and images"];

const GRADE_TONE: Record<string, string> = { A: "var(--good)", B: "#0EA5E9", C: "var(--warn)", D: "#EA580C", F: "var(--bad)" };
const RATING_TONE: Record<Rating, string> = { good: "var(--good)", average: "var(--warn)", poor: "var(--bad)" };
const RATING_WORD: Record<Rating, string> = { good: "Good", average: "Needs work", poor: "Poor" };

const scoreTone = (n: number) => (n >= 90 ? "var(--good)" : n >= 50 ? "var(--warn)" : "var(--bad)");

function withScheme(v: string) {
  const t = v.trim();
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

/* ── Score ring ──────────────────────────────────────────────────────────── */

function Ring({ value, tone, size = 112, children }: { value: number; tone: string; size?: number; children: React.ReactNode }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r} fill="none" stroke={tone} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/* ── One finding ─────────────────────────────────────────────────────────── */

function Finding({ f }: { f: AuditFinding }) {
  return (
    <li className="flex gap-3 py-3.5 border-b border-[var(--border)] last:border-0">
      <span
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
        style={{ background: `color-mix(in srgb, ${f.passed ? "var(--good)" : f.severity === "critical" ? "var(--bad)" : "var(--warn)"} 16%, transparent)` }}
      >
        {f.passed
          ? <IconCheck size={14} className="text-[var(--good)]" />
          : f.severity === "critical" ? <IconX size={14} className="text-[var(--bad)]" /> : <IconAlertTriangle size={13} className="text-[var(--warn)]" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-semibold text-[var(--ink)]">
          {f.label}
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--ink-faint)]">{CATEGORY_LABEL[f.category]}</span>
        </p>
        <p className="mt-1 text-[14px] leading-relaxed text-[var(--ink-muted)] break-words">{f.detail}</p>
        {!f.passed && (
          <p className="mt-2 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-[13.5px] leading-relaxed text-[var(--ink)]">
            <span className="font-semibold">How to fix: </span>{f.fix}
          </p>
        )}
      </div>
    </li>
  );
}

function Group({ title, hint, items, tone }: { title: string; hint: string; items: AuditFinding[]; tone: string }) {
  if (!items.length) return null;
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display text-lg text-[var(--ink)]">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: tone }} aria-hidden />
          {title}
          <span className="font-mono text-[12px] text-[var(--ink-faint)]">{items.length}</span>
        </h3>
      </div>
      <p className="mt-1 text-[13.5px] text-[var(--ink-muted)]">{hint}</p>
      <ul className="mt-2">{items.map((f) => <Finding key={f.label} f={f} />)}</ul>
    </section>
  );
}

/* ── Google speed panel ──────────────────────────────────────────────────── */

type SpeedState = { status: "loading" } | { status: "done"; result: SpeedResult } | { status: "error"; error: string };

function SpeedCard({ strategy, state, onRetry }: { strategy: Strategy; state: SpeedState; onRetry: () => void }) {
  const Icon = strategy === "mobile" ? IconDeviceMobile : IconDeviceDesktop;
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ink)]">
        <Icon size={16} className="text-[var(--brand)]" /> {strategy === "mobile" ? "On a phone" : "On a computer"}
      </p>

      {state.status === "loading" && (
        <div className="mt-4 flex items-center gap-4">
          <div className="h-[88px] w-[88px] shrink-0 animate-pulse rounded-full border-8 border-[var(--border)]" />
          <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">
            <IconLoader2 size={14} className="mr-1 inline animate-spin" />
            Google is loading your site {strategy === "mobile" ? "on a mid-range phone" : "on a desktop"}. This takes up to 30 seconds.
          </p>
        </div>
      )}

      {state.status === "error" && (
        <div className="mt-4">
          <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">{state.error}</p>
          <button type="button" onClick={onRetry} className="btn-ghost mt-3 h-9 px-4 text-[13px]">
            <IconRefresh size={14} /> Try again
          </button>
        </div>
      )}

      {state.status === "done" && (
        <>
          <div className="mt-4 flex items-center gap-4">
            {state.result.score !== null ? (
              <Ring value={state.result.score} tone={scoreTone(state.result.score)} size={88}>
                <span className="font-display text-2xl text-[var(--ink)]">{state.result.score}</span>
                <span className="text-[10px] text-[var(--ink-faint)]">/ 100</span>
              </Ring>
            ) : <span className="text-[var(--ink-muted)]">No score</span>}
            <div className="min-w-0 text-[13px] leading-relaxed text-[var(--ink-muted)]">
              {state.result.field ? (
                <>
                  <p>
                    Real visitors:{" "}
                    <strong style={{ color: RATING_TONE[state.result.field.overall] }}>{RATING_WORD[state.result.field.overall]}</strong>
                  </p>
                  <p className="text-[12px] text-[var(--ink-faint)]">
                    From Chrome users over 28 days{state.result.field.fromWholeSite ? ", across your whole site" : ""}.
                  </p>
                </>
              ) : (
                <p>Google&apos;s test score. Not enough visitor data yet for real-user results.</p>
              )}
            </div>
          </div>

          {state.result.field && (
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {([["Loads", state.result.field.lcp], ["Responds", state.result.field.inp], ["Stays still", state.result.field.cls]] as const).map(([label, m]) =>
                m ? (
                  <div key={label} className="rounded-lg bg-[var(--surface-2)] px-2 py-2">
                    <dt className="text-[11px] text-[var(--ink-faint)]">{label}</dt>
                    <dd className="mt-0.5 font-mono text-[13px] font-semibold" style={{ color: RATING_TONE[m.rating] }}>{m.value}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          )}

          <details className="mt-4 group/lab">
            <summary className="cursor-pointer list-none text-[12.5px] font-semibold text-[var(--brand)] flex items-center gap-1">
              Test details <IconChevronDown size={14} className="transition-transform group-open/lab:rotate-180" />
            </summary>
            <dl className="mt-2 space-y-1.5">
              {state.result.lab.map((m) => (
                <div key={m.label} className="flex justify-between gap-3 text-[13px]">
                  <dt className="text-[var(--ink-muted)]">{m.label}</dt>
                  <dd className="font-mono text-[var(--ink)]">{m.value}</dd>
                </div>
              ))}
            </dl>
          </details>
        </>
      )}
    </div>
  );
}

/* ── Main tool ───────────────────────────────────────────────────────────── */

export function FreeAudit({ shared }: { shared?: string | null }) {
  const [url, setUrl] = useState(shared ?? "");
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [speed, setSpeed] = useState<Record<Strategy, SpeedState> | null>(null);
  const [showPassed, setShowPassed] = useState(false);
  const [showMinor, setShowMinor] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const autoRan = useRef(false);

  const runSpeed = useCallback(async (target: string, strategy: Strategy) => {
    setSpeed((s) => ({ ...(s ?? { mobile: { status: "loading" }, desktop: { status: "loading" } }), [strategy]: { status: "loading" } }));
    try {
      const res = await fetch(`/api/tools/free-audit/speed?${new URLSearchParams({ url: target, strategy })}`);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Google's speed test didn't respond.");
      setSpeed((s) => ({ ...(s as Record<Strategy, SpeedState>), [strategy]: { status: "done", result: json.result } }));
    } catch (err: unknown) {
      setSpeed((s) => ({ ...(s as Record<Strategy, SpeedState>), [strategy]: { status: "error", error: err instanceof Error ? err.message : "Speed test failed." } }));
    }
  }, []);

  const run = useCallback(async (raw: string) => {
    const target = withScheme(raw);
    if (!raw.trim()) { setError("Enter your website address, e.g. yourbusiness.com"); return; }
    setRunning(true);
    setError(null);
    setReport(null);
    setSpeed(null);
    setShowPassed(false);
    setShowMinor(false);
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1400);
    try {
      const res = await fetch("/api/tools/free-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "We couldn't check that site.");
      const rep = json.report as AuditReport;
      setReport(rep);
      setSpeed({ mobile: { status: "loading" }, desktop: { status: "loading" } });
      void runSpeed(rep.finalUrl, "mobile");
      void runSpeed(rep.finalUrl, "desktop");
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      clearInterval(timer);
      setRunning(false);
    }
  }, [runSpeed]);

  // A shared result link (?r=) re-runs the check for that site.
  useEffect(() => {
    if (shared && !autoRan.current) {
      autoRan.current = true;
      void run(shared);
    }
  }, [shared, run]);

  const failed = report?.findings.filter((f) => !f.passed) ?? [];
  const fixFirst = failed.filter((f) => f.severity === "critical");
  const worthFixing = failed.filter((f) => f.severity !== "critical");
  const important = worthFixing.filter((f) => f.severity === "important");
  const niceToHave = worthFixing.filter((f) => f.severity === "minor");
  const passed = report?.findings.filter((f) => f.passed) ?? [];
  const host = report ? new URL(report.finalUrl).hostname.replace(/^www\./, "") : "";
  const mobileScore = speed?.mobile.status === "done" ? speed.mobile.result.score : null;

  const categories = report
    ? (Object.keys(CATEGORY_LABEL) as AuditFinding["category"][]).map((c) => {
        const items = report.findings.filter((f) => f.category === c);
        return { c, ok: items.filter((f) => f.passed).length, total: items.length };
      }).filter((x) => x.total)
    : [];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Input */}
      <form
        onSubmit={(e) => { e.preventDefault(); void run(url); }}
        className="card p-4 sm:p-5"
        noValidate
      >
        <label htmlFor="audit-url-input" className="block text-[13px] font-semibold text-[var(--ink)]">Your website address</label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <IconSearch size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
            <input
              id="audit-url-input"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourbusiness.com"
              className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--page)] pl-11 pr-4 font-mono text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
            />
          </div>
          <button type="submit" disabled={running} className="btn-primary h-12 px-7 text-[15px] whitespace-nowrap">
            {running ? <IconLoader2 size={17} className="animate-spin" /> : null}
            {running ? "Checking…" : "Check my site"}
            {!running && <IconArrowRight size={16} />}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-3 flex items-start gap-2 text-[14px] text-[var(--bad)]">
            <IconAlertCircle size={16} className="mt-0.5 shrink-0" />{error}
          </p>
        )}
        {!running && !report && !error && (
          <p className="mt-3 text-[12.5px] text-[var(--ink-faint)]">Free, no sign-up. Results in about 10 seconds, plus Google&apos;s speed test.</p>
        )}
        {running && (
          <ol className="mt-4 space-y-2" aria-live="polite">
            {STEPS.map((s, i) => (
              <li key={s} className={`flex items-center gap-2.5 text-[14px] transition-opacity ${i > step ? "opacity-35" : ""}`}>
                {i < step ? <IconCheck size={15} className="text-[var(--good)]" />
                  : i === step ? <IconLoader2 size={15} className="animate-spin text-[var(--brand)]" />
                  : <span className="h-[15px] w-[15px] rounded-full border border-[var(--border)]" />}
                <span className="text-[var(--ink-muted)]">{s}</span>
              </li>
            ))}
          </ol>
        )}
      </form>

      {report && (
        <div ref={resultsRef} className="mt-8 space-y-5 scroll-mt-28">
          {/* Summary */}
          <section className="card p-5 sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Ring value={report.score} tone={GRADE_TONE[report.grade]}>
                <span className="font-display text-4xl leading-none" style={{ color: GRADE_TONE[report.grade] }}>{report.grade}</span>
                <span className="mt-1 text-[11px] text-[var(--ink-faint)]">{report.score} / 100</span>
              </Ring>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[12px] text-[var(--ink-faint)] break-all">{report.finalUrl}</p>
                <h2 className="mt-1 font-display text-[1.45rem] leading-snug text-[var(--ink)]">
                  {fixFirst.length
                    ? `${fixFirst.length} serious issue${fixFirst.length > 1 ? "s" : ""} to fix first on ${host}.`
                    : important.length
                    ? `No serious issues on ${host}. ${important.length} thing${important.length > 1 ? "s" : ""} worth fixing.`
                    : niceToHave.length
                    ? `${host} is in good shape. Just ${niceToHave.length} small extra${niceToHave.length > 1 ? "s" : ""} to polish.`
                    : `${host} passed every check. Nice work.`}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map(({ c, ok, total }) => (
                    <span key={c} className="rounded-full border border-[var(--border)] px-3 py-1 text-[12.5px] text-[var(--ink-muted)]">
                      {CATEGORY_LABEL[c]} <strong className="text-[var(--ink)]">{ok}/{total}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Google speed */}
          {speed && (
            <section className="card p-5 sm:p-6">
              <h3 className="font-display text-lg text-[var(--ink)]">Speed, tested by Google</h3>
              <p className="mt-1 text-[13.5px] text-[var(--ink-muted)]">Google&apos;s own PageSpeed test, and how fast your site is for real visitors where Google has the data.</p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <SpeedCard strategy="mobile" state={speed.mobile} onRetry={() => runSpeed(report.finalUrl, "mobile")} />
                <SpeedCard strategy="desktop" state={speed.desktop} onRetry={() => runSpeed(report.finalUrl, "desktop")} />
              </div>
              {speed.mobile.status === "done" && speed.mobile.result.opportunities.length > 0 && (
                <div className="mt-5">
                  <p className="text-[13px] font-semibold text-[var(--ink)]">What slows it down on phones</p>
                  <ul className="mt-2 space-y-1.5">
                    {speed.mobile.result.opportunities.map((o) => (
                      <li key={o.title} className="flex justify-between gap-3 text-[13.5px]">
                        <span className="text-[var(--ink-muted)]">{o.title}</span>
                        <span className="shrink-0 font-mono text-[var(--warn)]">saves {o.savings}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          <Group title="Fix first" hint="These hurt trust, sales or Google ranking the most." items={fixFirst} tone="var(--bad)" />
          <Group title="Worth fixing" hint="Real wins for Google and visitors, most of them quick." items={important} tone="var(--warn)" />

          {niceToHave.length > 0 && (
            <section className="card p-5 sm:p-6">
              <button type="button" onClick={() => setShowMinor((v) => !v)} aria-expanded={showMinor} className="flex w-full items-center justify-between gap-3 text-left">
                <span>
                  <span className="flex items-center gap-2 font-display text-lg text-[var(--ink)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--ink-faint)]" aria-hidden />
                    Nice to have
                    <span className="font-mono text-[12px] text-[var(--ink-faint)]">{niceToHave.length}</span>
                  </span>
                  <span className="mt-1 block text-[13.5px] text-[var(--ink-muted)]">Extra polish and hardening. Do these after the list above.</span>
                </span>
                <IconChevronDown size={18} className={`shrink-0 text-[var(--ink-faint)] transition-transform ${showMinor ? "rotate-180" : ""}`} />
              </button>
              {showMinor && <ul className="mt-2">{niceToHave.map((f) => <Finding key={f.label} f={f} />)}</ul>}
            </section>
          )}

          {passed.length > 0 && (
            <section className="card p-5 sm:p-6">
              <button type="button" onClick={() => setShowPassed((v) => !v)} aria-expanded={showPassed} className="flex w-full items-center justify-between gap-3 text-left">
                <span className="flex items-center gap-2 font-display text-lg text-[var(--ink)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--good)]" aria-hidden />
                  Looks good
                  <span className="font-mono text-[12px] text-[var(--ink-faint)]">{passed.length}</span>
                </span>
                <IconChevronDown size={18} className={`text-[var(--ink-faint)] transition-transform ${showPassed ? "rotate-180" : ""}`} />
              </button>
              {showPassed && <ul className="mt-2">{passed.map((f) => <Finding key={f.label} f={f} />)}</ul>}
            </section>
          )}

          <p className="px-1 text-[12.5px] leading-relaxed text-[var(--ink-faint)]">
            Automated checks of your homepage, run {new Date(report.checkedAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}.
            They can&apos;t judge your design, copy or how easy it is to buy from you. That&apos;s what the engineer review below is for.
          </p>

          <ResultActions
            tool="free-audit"
            answers={{ url: report.finalUrl }}
            shareText={`${host} scored ${report.grade} (${report.score}/100) on TechBuddy's free site check. Check yours:`}
            summary={{ url: report.finalUrl, score: report.score, grade: report.grade, fixFirst: fixFirst.map((f) => f.label), mobileSpeed: mobileScore }}
            selections={{ url: report.finalUrl }}
            primary={{
              label: fixFirst.length || worthFixing.length ? "Want us to fix these for you?" : "Want to make it faster still?",
              hint: "Send the results and get a fixed price. Most of these are a few hours' work.",
              href: quoteHref({
                from: "Free site check",
                note: `Site check for ${report.finalUrl}: ${report.grade} (${report.score}/100)${mobileScore !== null ? `, mobile speed ${mobileScore}/100` : ""}. To fix: ${failed.slice(0, 5).map((f) => f.label).join("; ") || "nothing major"}.`,
              }),
            }}
            next={[
              { label: "PDF report + 5-page check", hint: "Premium Audit", href: "/tools/premium-audit" },
              { label: "What does downtime cost you?", hint: "Downtime Cost Calculator", href: "/tools/downtime-cost-calculator" },
            ]}
            onReset={() => { setReport(null); setSpeed(null); setUrl(""); }}
          />

          {/* Human review */}
          <details className="card p-5 sm:p-6 group/human">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <span className="flex items-center gap-3">
                <span className="icon-tile" aria-hidden><IconUser size={18} /></span>
                <span>
                  <span className="block font-display text-lg text-[var(--ink)]">Want an engineer to go deeper?</span>
                  <span className="block text-[13.5px] text-[var(--ink-muted)]">Free. A person reviews your design, journey and code, and replies within 48 hours.</span>
                </span>
              </span>
              <IconChevronDown size={18} className="shrink-0 text-[var(--ink-faint)] transition-transform group-open/human:rotate-180" />
            </summary>
            <div className="mt-6">
              <FreeAuditForm initialUrl={report.finalUrl} />
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
