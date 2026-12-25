"use client";

import { useState } from "react";
import { IconPlus, IconTrash, IconSend, IconCheck, IconLoader2, IconAlertCircle } from "@tabler/icons-react";
import {
  type BotFlow, type BotOption, type TemplateId, type TriviaQuestion, type WheelPrize,
  DEFAULT_BOT_FLOW, DICE_RULES, TEMPLATES, pctText, uid,
} from "@/types/whatsappBot";
import { BotSimulator } from "@/components/bot/BotSimulator";
import { TemplateArt } from "@/components/bot/BotGraphics";
import { captureToolLead } from "@/lib/captureToolLead";
import { validateEmail, validateName } from "@/lib/validate";

const field = "w-full bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3 focus:outline-none focus:border-[var(--brand)] focus:ring-1 focus:ring-[var(--brand)]/30 transition-colors";
const label = "block text-xs font-medium text-[var(--ink-muted)] mb-1";

const ART_LABEL: Record<TemplateId, string> = { menu: "Menu & FAQs", dice: "Roll to win", trivia: "Quiz", word: "Daily word", wheel: "Prize wheel" };

export function WhatsappBotBuilder() {
  const [flow, setFlow] = useState<BotFlow>(DEFAULT_BOT_FLOW);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const set = <K extends keyof BotFlow>(key: K, value: BotFlow[K]) => setFlow((prev) => ({ ...prev, [key]: value }));
  const patch = <K extends "dice" | "trivia" | "word" | "wheel">(key: K, value: Partial<BotFlow[K]>) =>
    setFlow((prev) => ({ ...prev, [key]: { ...prev[key], ...value } }));

  const pickTemplate = (id: TemplateId) => {
    const t = TEMPLATES.find((x) => x.id === id)!;
    setFlow((prev) => ({
      ...prev,
      template: id,
      // Swap the greeting only if they haven't written their own.
      welcomeMessage: TEMPLATES.some((x) => x.welcome === prev.welcomeMessage) ? t.welcome : prev.welcomeMessage,
    }));
  };

  /* Menu options */
  const addOption = () => setFlow((prev) => ({ ...prev, options: [...prev.options, { id: uid(), label: "", reply: "" }] }));
  const removeOption = (id: string) => setFlow((prev) => ({ ...prev, options: prev.options.filter((o) => o.id !== id) }));
  const updateOption = (id: string, p: Partial<BotOption>) =>
    setFlow((prev) => ({ ...prev, options: prev.options.map((o) => (o.id === id ? { ...o, ...p } : o)) }));

  /* Trivia */
  const updateQuestion = (id: string, p: Partial<TriviaQuestion>) =>
    patch("trivia", { questions: flow.trivia.questions.map((q) => (q.id === id ? { ...q, ...p } : q)) });
  const addQuestion = () =>
    patch("trivia", { questions: [...flow.trivia.questions, { id: uid(), q: "", answers: ["", "", ""], correct: 0 }] });
  const removeQuestion = (id: string) => {
    const questions = flow.trivia.questions.filter((q) => q.id !== id);
    patch("trivia", { questions, passMark: Math.min(flow.trivia.passMark, questions.length) });
  };

  /* Wheel */
  const updatePrize = (id: string, p: Partial<WheelPrize>) =>
    patch("wheel", { prizes: flow.wheel.prizes.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const wheelTotal = flow.wheel.prizes.reduce((s, p) => s + p.weight, 0) || 1;
  const winChance = flow.wheel.prizes.filter((p) => p.win).reduce((s, p) => s + p.weight, 0) / wheelTotal;

  const wordOk = /^[A-Za-z]{5}$/.test(flow.word.secret);
  const triviaOk = flow.trivia.questions.length > 0 && flow.trivia.questions.every((q) => q.q.trim() && q.answers.every((a) => a.trim()) && new Set(q.answers.map((a) => a.trim().toLowerCase())).size === 3);
  const diceRule = DICE_RULES.find((r) => r.id === flow.dice.rule)!;

  const configFor = () => {
    switch (flow.template) {
      case "menu": return { options: flow.options, fallbackMessage: flow.fallbackMessage };
      case "dice": return flow.dice;
      case "trivia": return flow.trivia;
      case "word": return flow.word;
      case "wheel": return flow.wheel;
    }
  };

  const submit = async () => {
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    if (nameErr || emailErr) { setError(nameErr ?? emailErr); return; }
    if (!flow.businessName.trim()) { setError("Enter your business name at the top."); return; }
    if (flow.template === "word" && !wordOk) { setError("The word of the day needs exactly 5 letters."); return; }
    if (flow.template === "trivia" && !triviaOk) { setError("Every quiz question needs a question and three different answers."); return; }

    setSubmitting(true);
    setError(null);
    try {
      captureToolLead({
        tool: "whatsapp-bot-builder",
        source: "quote-click",
        email,
        selections: {
          template: flow.template,
          businessName: flow.businessName,
          welcomeMessage: flow.welcomeMessage.replaceAll("{business}", flow.businessName),
          config: configFor(),
          contactName: name,
          contactPhone: phone,
        },
        result: { template: TEMPLATES.find((t) => t.id === flow.template)?.name },
      });
      await new Promise((r) => setTimeout(r, 400));
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* ── Template picker ──────────────────────────────────────────────── */}
      <div>
        <p className="eyebrow mb-3">1 · Pick what your bot does</p>
        <div className="swipe-row -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:overflow-visible">
          {TEMPLATES.map((t) => {
            const on = flow.template === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => pickTemplate(t.id)}
                aria-pressed={on}
                className={[
                  "wash group w-[220px] shrink-0 p-2.5 text-left sm:w-auto",
                  on ? "ring-2 ring-[var(--brand)]" : "",
                ].join(" ")}
              >
                <span className="geo-labelled art-frame relative aspect-[5/3] w-full">
                  <TemplateArt id={t.id} />
                  <span className="geo-label" aria-hidden><span className="geo-label-dot" style={{ background: t.tag === "Game" ? "#FFD23F" : "#18E07A" }} />{ART_LABEL[t.id]}</span>
                </span>
                <span className="block px-1.5 pb-1 pt-3">
                  <span className="flex items-center gap-2">
                    <span className="font-display text-[15px] text-[var(--ink)]">{t.name}</span>
                    {t.tag === "Game" && <span className="rounded-full bg-[var(--brand)]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--brand)]">Game</span>}
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-[var(--ink-muted)]">{t.blurb}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.15fr_1fr] [&>*]:min-w-0">
        {/* ── Settings ───────────────────────────────────────────────────── */}
        <div className="space-y-6">
          <div className="card p-6">
            <p className="eyebrow mb-3">2 · Your business</p>
            <div className="space-y-3">
              <div>
                <label className={label} htmlFor="bot-biz">Business name</label>
                <input id="bot-biz" value={flow.businessName} onChange={(e) => set("businessName", e.target.value)} placeholder="Bimpe's Bakes" className={field} />
              </div>
              <div>
                <label className={label} htmlFor="bot-welcome">Welcome message</label>
                <textarea id="bot-welcome" value={flow.welcomeMessage} onChange={(e) => set("welcomeMessage", e.target.value)} rows={2} className={`${field} resize-none`} />
                <p className="mt-1 text-[11px] text-[var(--ink-faint)]">Use {"{business}"} for your name, and *stars* for bold, as on WhatsApp.</p>
              </div>
            </div>
          </div>

          {/* Menu */}
          {flow.template === "menu" && (
            <>
              <div className="card p-6">
                <div className="mb-3 flex items-center justify-between">
                  <p className="eyebrow mb-0">3 · Menu options</p>
                  <button type="button" onClick={addOption} className="btn-ghost h-8 px-3 text-xs"><IconPlus size={13} />Add option</button>
                </div>
                <p className="mb-3 text-[12px] text-[var(--ink-faint)]">Up to 3 show as tap buttons. More than 3 become a numbered list.</p>
                <div className="space-y-3">
                  {flow.options.map((o, i) => (
                    <div key={o.id} className="rounded-lg border border-[var(--border)] p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[var(--brand)]">Option {i + 1}</span>
                        <button type="button" onClick={() => removeOption(o.id)} className="text-[var(--ink-faint)] transition-colors hover:text-[var(--bad)]" aria-label="Remove option"><IconTrash size={13} /></button>
                      </div>
                      <input value={o.label} onChange={(e) => updateOption(o.id, { label: e.target.value.slice(0, 20) })} placeholder="Button text (max 20 letters)" className={`${field} mb-2`} />
                      <textarea value={o.reply} onChange={(e) => updateOption(o.id, { reply: e.target.value })} placeholder="What the bot replies" rows={2} className={`${field} resize-none`} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="card p-6">
                <p className="eyebrow mb-3">When the bot doesn&apos;t understand</p>
                <textarea value={flow.fallbackMessage} onChange={(e) => set("fallbackMessage", e.target.value)} rows={2} className={`${field} resize-none`} />
              </div>
            </>
          )}

          {/* Dice */}
          {flow.template === "dice" && (
            <div className="card space-y-4 p-6">
              <p className="eyebrow mb-0">3 · Game rules</p>
              <div>
                <span className={label}>Number of dice</span>
                <div className="grid grid-cols-2 gap-2">
                  {([1, 2] as const).map((n) => (
                    <button key={n} type="button" aria-pressed={flow.dice.dice === n}
                      onClick={() => patch("dice", { dice: n, rule: DICE_RULES.find((r) => r.dice === n)!.id })}
                      className={`rounded-lg border px-3 py-2 text-sm ${flow.dice.dice === n ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]" : "border-[var(--border)] text-[var(--ink-muted)]"}`}>
                      {n === 1 ? "One die" : "Two dice"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={label} htmlFor="dice-rule">To win, the customer must…</label>
                <select id="dice-rule" value={flow.dice.rule} onChange={(e) => patch("dice", { rule: e.target.value as BotFlow["dice"]["rule"] })} className={field}>
                  {DICE_RULES.filter((r) => r.dice === flow.dice.dice).map((r) => <option key={r.id} value={r.id}>{r.label} ({pctText(r.odds)} win)</option>)}
                </select>
                <p className="mt-1 text-[11.5px] text-[var(--ink-faint)]">About {pctText(diceRule.odds)} of players will win, so 100 players means roughly {Math.round(diceRule.odds * 100)} rewards.</p>
              </div>
              <div>
                <label className={label} htmlFor="dice-code">Reward code</label>
                <input id="dice-code" value={flow.dice.rewardCode} onChange={(e) => patch("dice", { rewardCode: e.target.value.toUpperCase().slice(0, 16) })} className={`${field} font-mono`} />
              </div>
              <div>
                <label className={label} htmlFor="dice-win">Winning message</label>
                <textarea id="dice-win" value={flow.dice.winMessage} onChange={(e) => patch("dice", { winMessage: e.target.value })} rows={2} className={`${field} resize-none`} />
              </div>
              <div>
                <label className={label} htmlFor="dice-lose">Losing message</label>
                <textarea id="dice-lose" value={flow.dice.loseMessage} onChange={(e) => patch("dice", { loseMessage: e.target.value })} rows={2} className={`${field} resize-none`} />
              </div>
            </div>
          )}

          {/* Trivia */}
          {flow.template === "trivia" && (
            <div className="card space-y-4 p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow mb-0">3 · Questions</p>
                {flow.trivia.questions.length < 5 && <button type="button" onClick={addQuestion} className="btn-ghost h-8 px-3 text-xs"><IconPlus size={13} />Add question</button>}
              </div>
              {flow.trivia.questions.map((q, i) => (
                <div key={q.id} className="rounded-lg border border-[var(--border)] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--brand)]">Question {i + 1}</span>
                    {flow.trivia.questions.length > 1 && <button type="button" onClick={() => removeQuestion(q.id)} className="text-[var(--ink-faint)] hover:text-[var(--bad)]" aria-label="Remove question"><IconTrash size={13} /></button>}
                  </div>
                  <input value={q.q} onChange={(e) => updateQuestion(q.id, { q: e.target.value })} placeholder="The question" className={`${field} mb-2`} />
                  <div className="space-y-1.5">
                    {q.answers.map((a, ai) => (
                      <div key={ai} className="flex items-center gap-2">
                        <input type="radio" name={`correct-${q.id}`} checked={q.correct === ai} onChange={() => updateQuestion(q.id, { correct: ai as 0 | 1 | 2 })} aria-label={`Answer ${ai + 1} is correct`} className="h-4 w-4 accent-[var(--good)]" />
                        <input value={a} onChange={(e) => { const answers = [...q.answers] as [string, string, string]; answers[ai] = e.target.value.slice(0, 20); updateQuestion(q.id, { answers }); }}
                          placeholder={`Answer ${ai + 1}`} className={field} />
                      </div>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--ink-faint)]">Tick the right answer. Answers become tap buttons (max 20 letters).</p>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={label} htmlFor="quiz-pass">Right answers to win</label>
                  <select id="quiz-pass" value={flow.trivia.passMark} onChange={(e) => patch("trivia", { passMark: Number(e.target.value) })} className={field}>
                    {flow.trivia.questions.map((_, i) => <option key={i} value={i + 1}>{i + 1} of {flow.trivia.questions.length}</option>)}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="quiz-code">Reward code</label>
                  <input id="quiz-code" value={flow.trivia.rewardCode} onChange={(e) => patch("trivia", { rewardCode: e.target.value.toUpperCase().slice(0, 16) })} className={`${field} font-mono`} />
                </div>
              </div>
            </div>
          )}

          {/* Word */}
          {flow.template === "word" && (
            <div className="card space-y-4 p-6">
              <p className="eyebrow mb-0">3 · Today&apos;s word</p>
              <div>
                <label className={label} htmlFor="word-secret">The 5-letter word</label>
                <input id="word-secret" value={flow.word.secret} onChange={(e) => patch("word", { secret: e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5) })} className={`${field} font-mono tracking-[0.3em]`} />
                {!wordOk && <p className="mt-1 text-[11.5px] text-[var(--bad)]">Needs exactly 5 letters.</p>}
                <p className="mt-1 text-[11.5px] text-[var(--ink-faint)]">Pick something linked to your business. We can rotate a list of words daily when it goes live.</p>
              </div>
              <div>
                <label className={label} htmlFor="word-code">Reward code</label>
                <input id="word-code" value={flow.word.rewardCode} onChange={(e) => patch("word", { rewardCode: e.target.value.toUpperCase().slice(0, 16) })} className={`${field} font-mono`} />
              </div>
            </div>
          )}

          {/* Wheel */}
          {flow.template === "wheel" && (
            <div className="card space-y-4 p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow mb-0">3 · Prizes</p>
                {flow.wheel.prizes.length < 8 && (
                  <button type="button" onClick={() => patch("wheel", { prizes: [...flow.wheel.prizes, { id: uid(), label: "", weight: 2, win: true }] })} className="btn-ghost h-8 px-3 text-xs"><IconPlus size={13} />Add prize</button>
                )}
              </div>
              {flow.wheel.prizes.map((p) => (
                <div key={p.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
                  <input value={p.label} onChange={(e) => updatePrize(p.id, { label: e.target.value.slice(0, 24) })} placeholder="Prize" className={field} aria-label="Prize name" />
                  <label className="flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)]">
                    Chance
                    <select value={p.weight} onChange={(e) => updatePrize(p.id, { weight: Number(e.target.value) })} className="rounded-md border border-[var(--border)] bg-[var(--page)] px-1.5 py-1.5 text-[12px] text-[var(--ink)]">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((w) => <option key={w} value={w}>{w}</option>)}
                    </select>
                    <span className="w-9 text-right font-mono text-[11px] text-[var(--ink-faint)]">{pctText(p.weight / wheelTotal)}</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <label className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                      <input type="checkbox" checked={p.win} onChange={(e) => updatePrize(p.id, { win: e.target.checked })} className="h-3.5 w-3.5 accent-[var(--good)]" />Win
                    </label>
                    {flow.wheel.prizes.length > 2 && (
                      <button type="button" onClick={() => patch("wheel", { prizes: flow.wheel.prizes.filter((x) => x.id !== p.id) })} className="ml-1 text-[var(--ink-faint)] hover:text-[var(--bad)]" aria-label="Remove prize"><IconTrash size={13} /></button>
                    )}
                  </div>
                </div>
              ))}
              <p className="text-[11.5px] text-[var(--ink-faint)]">Untick &quot;Win&quot; for a no-prize slice. Right now about {pctText(winChance)} of spins win something.</p>
              <div>
                <label className={label} htmlFor="wheel-code">Reward code</label>
                <input id="wheel-code" value={flow.wheel.rewardCode} onChange={(e) => patch("wheel", { rewardCode: e.target.value.toUpperCase().slice(0, 16) })} className={`${field} font-mono`} />
              </div>
            </div>
          )}

          {/* Send */}
          <div className="card p-6">
            <p className="eyebrow mb-1">4 · Send it to us to put live</p>
            <p className="mb-4 text-sm leading-relaxed text-[var(--ink-muted)]">
              Going live on the WhatsApp Business API needs Meta verification. We handle that, plus one-play-per-day limits and unique codes for games.
            </p>
            {sent ? (
              <div className="flex items-center gap-2 text-sm text-[var(--good)]"><IconCheck size={16} className="shrink-0" /><span>Sent! We&apos;ll be in touch to get this live.</span></div>
            ) : (
              <>
                <div className="mb-3 grid gap-3 sm:grid-cols-3">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" className={field} />
                  <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" aria-label="Email" className={field} />
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp number" aria-label="WhatsApp number" className={field} />
                </div>
                {error && <div className="mb-3 flex items-center gap-2 text-xs text-[var(--bad)]"><IconAlertCircle size={14} className="shrink-0" /><span>{error}</span></div>}
                <button type="button" onClick={submit} disabled={submitting} className="btn-primary h-11 px-6 text-sm">
                  {submitting ? <IconLoader2 size={16} className="animate-spin" /> : <IconSend size={16} />}
                  {submitting ? "Sending…" : "Send my bot to the team"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── Live preview ───────────────────────────────────────────────── */}
        <div className="order-first lg:order-none lg:sticky lg:top-24">
          <p className="mb-4 text-center text-xs text-[var(--ink-faint)]">Live preview: tap the buttons or type, just like WhatsApp</p>
          <BotSimulator key={JSON.stringify([flow.template, flow.businessName, flow.welcomeMessage, flow.options, flow.fallbackMessage, flow[flow.template === "menu" ? "dice" : flow.template]])} flow={flow} />
        </div>
      </div>
    </div>
  );
}
