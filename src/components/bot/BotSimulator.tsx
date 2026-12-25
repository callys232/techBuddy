"use client";

import { useEffect, useRef, useState } from "react";
import { IconBrandWhatsapp, IconPhoto, IconRefresh, IconSend } from "@tabler/icons-react";
import {
  type BotFlow, type TileState, diceWins, rollDie, scoreGuess, spinWheel,
} from "@/types/whatsappBot";
import { DiceImage, ScoreCard, WheelImage, WordGrid } from "@/components/bot/BotGraphics";

/* ── Message model: only what WhatsApp can really send ──────────────────── */

type Picture =
  | { kind: "dice"; faces: number[] }
  | { kind: "word"; rows: { word: string; states: TileState[] }[] }
  | { kind: "wheel"; winner: number }
  | { kind: "score"; score: number; total: number; passed: boolean };

interface Msg {
  id: number;
  from: "bot" | "user";
  text?: string;
  picture?: Picture;
  /** WhatsApp reply buttons: at most 3. */
  buttons?: string[];
}

type Game =
  | { t: "idle" }
  | { t: "trivia"; index: number; score: number }
  | { t: "word"; rows: { word: string; states: TileState[] }[]; over: boolean };

let nextId = 1;
const bot = (m: Omit<Msg, "id" | "from">): Msg => ({ id: nextId++, from: "bot", ...m });
const user = (text: string): Msg => ({ id: nextId++, from: "user", text });

/** Renders WhatsApp *bold* and keeps line breaks. */
function WaText({ text }: { text: string }) {
  const parts = text.split(/(\*[^*\n]+\*)/g);
  return (
    <span className="whitespace-pre-wrap break-words">
      {parts.map((p, i) => (p.startsWith("*") && p.endsWith("*") && p.length > 2 ? <strong key={i}>{p.slice(1, -1)}</strong> : <span key={i}>{p}</span>))}
    </span>
  );
}

function makeWelcome(flow: BotFlow): Msg[] {
  const welcome = flow.welcomeMessage.replaceAll("{business}", flow.businessName.trim() || "our business");
  switch (flow.template) {
    case "menu": {
      const opts = flow.options.filter((o) => o.label.trim());
      return opts.length <= 3
        ? [bot({ text: welcome, buttons: opts.map((o) => o.label) })]
        : [bot({ text: `${welcome}\n\n${opts.map((o, i) => `${i + 1}. ${o.label}`).join("\n")}\n\nReply with a number.` })];
    }
    case "dice": return [bot({ text: welcome, buttons: ["Roll the dice 🎲", "How it works"] })];
    case "trivia": return [bot({ text: welcome, buttons: ["Start the quiz", "How it works"] })];
    case "word": return [bot({ text: welcome })];
    case "wheel": return [bot({ text: welcome, buttons: ["Spin the wheel 🎡", "See the prizes"] })];
  }
}

const freshGame = (flow: BotFlow): Game => (flow.template === "word" ? { t: "word", rows: [], over: false } : { t: "idle" });

/** The parent remounts this (via key) whenever the flow's settings change,
 *  so every edit starts a clean conversation. */
export function BotSimulator({ flow }: { flow: BotFlow }) {
  const [msgs, setMsgs] = useState<Msg[]>(() => makeWelcome(flow));
  const [game, setGame] = useState<Game>(() => freshGame(flow));
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const welcomeMsgs = () => makeWelcome(flow);

  const restart = () => {
    setMsgs(makeWelcome(flow));
    setGame(freshGame(flow));
    setTyping(false);
    busy.current = false;
  };

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  /** Shows "typing…" briefly, then the bot's messages. */
  const reply = (out: Msg[], delay = 650) => {
    busy.current = true;
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, ...out]);
      busy.current = false;
    }, delay);
  };

  const askQuestion = (index: number): Msg => {
    const q = flow.trivia.questions[index];
    return bot({ text: `*Question ${index + 1} of ${flow.trivia.questions.length}*\n${q.q}`, buttons: [...q.answers] });
  };

  const handle = (raw: string) => {
    const text = raw.trim();
    if (!text || busy.current) return;
    setMsgs((m) => [...m, user(text)]);
    const lower = text.toLowerCase();

    if (["menu", "hi", "hello", "start", "restart"].includes(lower)) {
      setGame(freshGame(flow));
      reply(welcomeMsgs());
      return;
    }

    switch (flow.template) {
      case "menu": {
        const opts = flow.options.filter((o) => o.label.trim());
        const n = Number(text);
        const hit = opts.find((o) => o.label.toLowerCase() === lower) ?? (Number.isInteger(n) ? opts[n - 1] : undefined);
        reply([bot({ text: hit ? hit.reply || "…" : flow.fallbackMessage })]);
        return;
      }

      case "dice": {
        if (lower.startsWith("how")) {
          const rule = { six: "roll a 6", "five-plus": "roll a 5 or 6", double: "roll a double", "double-six": "roll a double six", "ten-plus": "roll a total of 10 or more" }[flow.dice.rule];
          reply([bot({ text: `Tap roll and we'll roll ${flow.dice.dice === 2 ? "two dice" : "a die"} for you. ${rule[0].toUpperCase()}${rule.slice(1)} to win. One roll per day.`, buttons: ["Roll the dice 🎲"] })]);
          return;
        }
        if (lower.startsWith("roll")) {
          const faces = Array.from({ length: flow.dice.dice }, rollDie);
          const won = diceWins(flow.dice.rule, faces);
          reply([bot({ picture: { kind: "dice", faces } })], 500);
          setTimeout(() => {
            reply([bot({
              text: won ? `${flow.dice.winMessage}\n\nYour code: *${flow.dice.rewardCode || "WINNER"}*` : flow.dice.loseMessage,
              buttons: ["Roll again (preview)", "Menu"],
            })]);
          }, 1800);
          return;
        }
        reply([bot({ text: flow.fallbackMessage, buttons: ["Roll the dice 🎲"] })]);
        return;
      }

      case "trivia": {
        const qs = flow.trivia.questions;
        if (game.t !== "trivia") {
          if (lower.startsWith("how")) {
            reply([bot({ text: `${qs.length} questions, tap the right answer. Get ${flow.trivia.passMark} or more right to win.`, buttons: ["Start the quiz"] })]);
            return;
          }
          if (lower.startsWith("start") || lower.startsWith("play")) {
            setGame({ t: "trivia", index: 0, score: 0 });
            reply([askQuestion(0)]);
            return;
          }
          reply([bot({ text: flow.fallbackMessage, buttons: ["Start the quiz"] })]);
          return;
        }
        const q = qs[game.index];
        const picked = q.answers.findIndex((a) => a.toLowerCase() === lower);
        if (picked < 0) {
          reply([bot({ text: "Tap one of the three answers.", buttons: [...q.answers] })]);
          return;
        }
        const right = picked === q.correct;
        const score = game.score + (right ? 1 : 0);
        const feedback = bot({ text: right ? "✅ Correct!" : `❌ Not quite. It's *${q.answers[q.correct]}*.` });
        if (game.index + 1 < qs.length) {
          setGame({ t: "trivia", index: game.index + 1, score });
          reply([feedback, askQuestion(game.index + 1)]);
        } else {
          const passed = score >= flow.trivia.passMark;
          setGame({ t: "idle" });
          reply([
            feedback,
            bot({ picture: { kind: "score", score, total: qs.length, passed } }),
            bot({
              text: passed ? `Brilliant! Show this code at checkout: *${flow.trivia.rewardCode || "QUIZ"}*` : `You needed ${flow.trivia.passMark}. Come back tomorrow for a new quiz!`,
              buttons: ["Play again (preview)", "Menu"],
            }),
          ]);
        }
        return;
      }

      case "word": {
        if (game.t !== "word") return;
        if (game.over) {
          if (lower.startsWith("play")) {
            setGame({ t: "word", rows: [], over: false });
            reply([bot({ text: "New game! Type your first 5-letter guess." })]);
          } else reply([bot({ text: "That's today's word done. Come back tomorrow for a new one!", buttons: ["Play again (preview)"] })]);
          return;
        }
        const guess = text.toUpperCase().replace(/[^A-Z]/g, "");
        if (guess.length !== 5 || text.replace(/\s/g, "").length !== 5) {
          reply([bot({ text: "Your guess needs to be exactly 5 letters. Try again!" })], 400);
          return;
        }
        const secret = flow.word.secret.toUpperCase();
        const rows = [...game.rows, { word: guess, states: scoreGuess(guess, secret) }];
        const won = guess === secret;
        const over = won || rows.length >= 6;
        setGame({ t: "word", rows, over });
        reply([
          bot({ picture: { kind: "word", rows } }),
          bot({
            text: won
              ? `🎉 You got it in ${rows.length}! Your code: *${flow.word.rewardCode || "WORD"}*`
              : over
              ? `Out of tries! The word was *${secret}*. New word tomorrow.`
              : `${6 - rows.length} ${6 - rows.length === 1 ? "try" : "tries"} left. 🟩 right spot, 🟨 wrong spot.`,
            buttons: over ? ["Play again (preview)"] : undefined,
          }),
        ], 500);
        return;
      }

      case "wheel": {
        const prizes = flow.wheel.prizes.filter((p) => p.label.trim() && p.weight > 0);
        if (lower.startsWith("see")) {
          const total = prizes.reduce((s, p) => s + p.weight, 0) || 1;
          reply([bot({ text: `*Today's prizes*\n${prizes.map((p) => `• ${p.label} (${Math.round((p.weight / total) * 100)}% chance)`).join("\n")}`, buttons: ["Spin the wheel 🎡"] })]);
          return;
        }
        if (lower.startsWith("spin") && prizes.length >= 2) {
          const winner = spinWheel(prizes);
          const p = prizes[winner];
          reply([bot({ picture: { kind: "wheel", winner } })], 500);
          setTimeout(() => {
            reply([bot({
              text: p.win ? `🎉 You won *${p.label}*! Your code: *${flow.wheel.rewardCode || "SPIN"}*` : `${p.label}. Better luck next time!`,
              buttons: ["Spin again (preview)", "Menu"],
            })]);
          }, 3600);
          return;
        }
        reply([bot({ text: prizes.length < 2 ? "Add at least two prizes to spin." : flow.fallbackMessage, buttons: ["Spin the wheel 🎡"] })]);
        return;
      }
    }
  };

  const wheelPrizes = flow.wheel.prizes.filter((p) => p.label.trim() && p.weight > 0);

  return (
    <div data-bot-sim className="mx-auto w-full max-w-[330px]">
      <div className="overflow-hidden rounded-[30px] border-[9px] border-[#0B1220] bg-[#0B141A] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
        {/* Header */}
        <div className="flex items-center gap-2.5 bg-[#075E54] px-3.5 py-2.5 text-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20"><IconBrandWhatsapp size={16} /></div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold leading-tight">{flow.businessName || "Your Business"}</p>
            <p className="text-[10.5px] text-white/75">{typing ? "typing…" : "online"}</p>
          </div>
          <button type="button" onClick={restart} aria-label="Restart the preview" className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15">
            <IconRefresh size={15} />
          </button>
        </div>

        {/* Chat */}
        <div ref={scroller} className="h-[430px] space-y-2 overflow-y-auto bg-[#E5DDD5] px-2.5 py-3" style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.04) 1px, transparent 1px)", backgroundSize: "14px 14px" }}>
          {msgs.map((m, i) => {
            const lastBot = m.from === "bot" && msgs.slice(i + 1).every((x) => x.from === "bot");
            return (
              <div key={m.id} className={`bot-msg-in flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[86%] ${m.picture ? "w-[86%]" : ""}`}>
                  <div className={[
                    "rounded-lg px-2.5 py-1.5 text-[13px] leading-snug text-[#111B21] shadow-sm",
                    m.from === "user" ? "rounded-tr-none bg-[#D9FDD3]" : "rounded-tl-none bg-white",
                    m.picture ? "p-1" : "",
                  ].join(" ")}>
                    {m.picture && (
                      <div className="relative overflow-hidden rounded-md">
                        {m.picture.kind === "dice" && <DiceImage faces={m.picture.faces} />}
                        {m.picture.kind === "word" && <WordGrid rows={m.picture.rows} />}
                        {m.picture.kind === "wheel" && <WheelImage prizes={wheelPrizes} winner={m.picture.winner} />}
                        {m.picture.kind === "score" && <ScoreCard score={m.picture.score} total={m.picture.total} passed={m.picture.passed} />}
                        <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                          <IconPhoto size={10} /> {m.picture.kind === "dice" || m.picture.kind === "wheel" ? "GIF" : "Image"}
                        </span>
                      </div>
                    )}
                    {m.text && <WaText text={m.text} />}
                  </div>
                  {m.buttons && m.buttons.length > 0 && (
                    <div className="mt-1 space-y-1">
                      {m.buttons.slice(0, 3).map((b) => (
                        <button
                          key={b}
                          type="button"
                          disabled={!lastBot}
                          onClick={() => handle(b)}
                          className="block w-full rounded-lg bg-white py-1.5 text-center text-[12.5px] font-medium text-[#027EB5] shadow-sm transition-colors hover:bg-[#F0F2F5] disabled:opacity-60"
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {typing && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-lg rounded-tl-none bg-white px-3 py-2.5 shadow-sm">
                {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8696A0]" style={{ animationDelay: `${d * 150}ms` }} />)}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => { e.preventDefault(); handle(input); setInput(""); }}
          className="flex items-center gap-2 bg-[#F0F2F5] px-2 py-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={flow.template === "word" ? "Type a 5-letter guess" : "Type a message"}
            aria-label="Message the bot"
            className="h-9 min-w-0 flex-1 rounded-full bg-white px-3.5 text-[13px] text-[#111B21] placeholder:text-[#8696A0] focus:outline-none"
          />
          <button type="submit" aria-label="Send" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00A884] text-white">
            <IconSend size={15} />
          </button>
        </form>
      </div>
      <p className="mt-3 text-center text-[11.5px] leading-relaxed text-[var(--ink-faint)]">
        Everything here is something WhatsApp can really send: text, up to 3 reply buttons, and images or GIFs.
      </p>
    </div>
  );
}
