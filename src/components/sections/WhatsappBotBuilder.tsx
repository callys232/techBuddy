"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconPlus,
  IconTrash,
  IconBrandWhatsapp,
  IconSend,
  IconCheck,
  IconLoader2,
  IconAlertCircle,
  IconDownload,
  IconCode,
  IconDeviceMobile,
  IconBell,
  IconBellOff,
  IconCrown,
  IconLock,
  IconDeviceGamepad2,
  IconSparkles,
  IconPlayerPlay,
  IconRefresh,
  IconVolume,
  IconVolumeOff,
  IconDice5,
} from "@tabler/icons-react";
import {
  type BotOption,
  type BotOptionEffect,
  type BotFlow,
  DEFAULT_BOT_FLOW,
  BOT_TEMPLATES,
  type BotTemplate,
  uid,
} from "@/types/whatsappBot";
import { captureToolLead } from "@/lib/captureToolLead";
import { validateContact, validateName } from "@/lib/validate";
import { UpgradeModal, type UpgradeFeatureCopy } from "@/components/ui/UpgradeModal";
import { authFetch } from "@/lib/authFetch";
import {
  playButtonClick,
  playDiceRoll,
  playMessagePop,
  playWinFanfare,
} from "@/lib/soundEffects";
import {
  RollingDiceWidget,
  ConfettiBurst,
  ScratchRevealWidget,
  WordleTileWidget,
  AdminAlertPulseWidget,
} from "@/components/ui/BotGameEffects";

const GAME_UPGRADE_COPY: UpgradeFeatureCopy = {
  title: "Unlock WhatsApp Viral Game Engines & Production Code",
  description:
    "Deploy interactive WhatsApp games with automated scoreboards, streak tracking, and high-retention player mechanics.",
  benefits: [
    "Full production Express & Meta WhatsApp Cloud API game webhook source code",
    "Includes Wordle emoji grid (🟩🟨⬛), Cyber Quest RPG, & Airtime Scratch-Card engines",
    "Automated instant Admin Notifications for winners and high-score achievements",
    "Full access to all 20+ TechBuddy premium tools & business generators",
  ],
};

const EFFECT_CHOICES: { id: BotOptionEffect; label: string }[] = [
  { id: "none",     label: "Standard" },
  { id: "dice-1",   label: "🎲 1 Die" },
  { id: "dice-2",   label: "🎲🎲 2 Dice" },
  { id: "confetti", label: "🎉 Prize Pop" },
  { id: "scratch",  label: "🎟️ Scratch" },
  { id: "wordle",   label: "🟩 Wordle" },
  { id: "alert",    label: "🔔 Alert" },
];

function resolveWelcome(flow: BotFlow): string {
  return flow.welcomeMessage.replace("{business}", flow.businessName || "our business");
}

/** Renders WhatsApp *bold* syntax and turns https://wa.me/... links into clickable green CTA buttons */
function FormattedWhatsAppText({ text }: { text: string }) {
  const waMatch = text.match(/https:\/\/wa\.me\/\S+/);
  const cleanText = waMatch ? text.replace(waMatch[0], "").trim() : text;

  const renderBold = (segment: string) => {
    const parts = segment.split(/(\*[^*]+\*)/g);
    return parts.map((part, idx) =>
      part.startsWith("*") && part.endsWith("*") ? (
        <strong key={idx} className="font-bold text-[#0b141a]">
          {part.slice(1, -1)}
        </strong>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  return (
    <div className="space-y-2">
      <div className="whitespace-pre-line leading-relaxed">{renderBold(cleanText)}</div>
      {waMatch && (
        <a
          href={waMatch[0]}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:brightness-105 active:scale-95 transition-all"
        >
          <IconBrandWhatsapp size={14} />
          Open WhatsApp Link →
        </a>
      )}
    </div>
  );
}

/* ── Live Interactive WhatsApp Simulator ─────────────────────────────────── */

interface SimEntry {
  id: string;
  optionIndex: number;
  optionLabel: string;
  replyText: string;
  effect: BotOptionEffect;
  diceValues: number[];
  rolling: boolean;
  revealed: boolean;
  celebrating: boolean;
  time: string;
}

function ChatMock({
  flow,
  muted,
  onToggleMute,
  triggerSignal,
}: {
  flow: BotFlow;
  muted: boolean;
  onToggleMute: () => void;
  triggerSignal: { optionId: string; nonce: number } | null;
}) {
  const [entries, setEntries] = useState<SimEntry[]>([]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset chat when switching template/business name
  useEffect(() => {
    setEntries([]);
    setTyping(false);
  }, [flow.businessName, flow.welcomeAsset]);

  // Auto-scroll chat feed when new entries appear
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [entries, typing]);

  const runOption = (option: BotOption, index: number) => {
    playButtonClick(muted);

    const effect: BotOptionEffect =
      option.effect ??
      (/double dice/i.test(option.label)
        ? "dice-2"
        : /roll.*die|dice/i.test(option.label)
        ? "dice-1"
        : /scratch/i.test(option.label)
        ? "scratch"
        : /guess/i.test(option.label)
        ? "wordle"
        : /claim|engineer|human|alert/i.test(option.label)
        ? "alert"
        : "none");

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const entryId = uid();

    // Generate real random dice roll values
    const diceCount = effect === "dice-2" ? 2 : 1;
    const finalDice = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
    const rollSummary =
      diceCount === 2
        ? `${finalDice[0]} & ${finalDice[1]} (Total ${finalDice[0] + finalDice[1]})`
        : String(finalDice[0]);

    const resolvedReply = option.reply
      .replace(/\{roll\}/gi, rollSummary)
      .replace(/You rolled a \*5\*/i, `You rolled a *${finalDice[0]}*`);

    setTyping(true);

    setTimeout(() => {
      setTyping(false);
      if (effect === "dice-1" || effect === "dice-2") {
        playDiceRoll(muted);
      } else {
        playMessagePop(muted);
      }

      setEntries((prev) => [
        ...prev.slice(-4),
        {
          id: entryId,
          optionIndex: index + 1,
          optionLabel: option.label || `Option ${index + 1}`,
          replyText: resolvedReply,
          effect,
          diceValues: finalDice,
          rolling: effect === "dice-1" || effect === "dice-2",
          revealed: effect !== "scratch",
          celebrating: effect === "confetti",
          time,
        },
      ]);

      // Settle dice roll or scratch reveal with celebration fanfare
      if (effect === "dice-1" || effect === "dice-2") {
        setTimeout(() => {
          setEntries((prev) =>
            prev.map((item) =>
              item.id === entryId ? { ...item, rolling: false, celebrating: true } : item
            )
          );
          playWinFanfare(muted);
        }, 900);
      } else if (effect === "scratch") {
        setTimeout(() => {
          setEntries((prev) =>
            prev.map((item) =>
              item.id === entryId ? { ...item, revealed: true, celebrating: true } : item
            )
          );
          playWinFanfare(muted);
        }, 700);
      } else if (effect === "confetti" || effect === "wordle") {
        setTimeout(() => playWinFanfare(muted), 250);
      }
    }, 260);
  };

  // Trigger from "Test" button inside option editor cards
  useEffect(() => {
    if (!triggerSignal) return;
    const idx = flow.options.findIndex((o) => o.id === triggerSignal.optionId);
    if (idx >= 0) {
      runOption(flow.options[idx], idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSignal]);

  return (
    <div
      id="whatsapp-live-simulator"
      className="rounded-[32px] border-[8px] border-[#111827] bg-[#ECE5DD] w-full max-w-[330px] mx-auto overflow-hidden shadow-2xl scroll-mt-24"
    >
      {/* WhatsApp Top Bar */}
      <div className="bg-[#075E54] text-white px-3.5 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <IconBrandWhatsapp size={17} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold leading-tight truncate">
              {flow.businessName || "Your Business"}
            </p>
            <p className="text-[10px] text-emerald-200 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
              {typing ? "typing..." : "online · tap buttons to play"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
            title={muted ? "Sound muted" : "Sound effects ON"}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors active:scale-90"
          >
            {muted ? <IconVolumeOff size={14} /> : <IconVolume size={14} />}
          </button>
          <button
            type="button"
            onClick={() => {
              playButtonClick(muted);
              setEntries([]);
            }}
            aria-label="Reset chat simulator"
            title="Reset chat"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors active:scale-90"
          >
            <IconRefresh size={14} />
          </button>
        </div>
      </div>

      {/* Chat Messages Canvas */}
      <div
        ref={scrollRef}
        className="p-3 space-y-2.5 h-[440px] overflow-y-auto"
        style={{
          backgroundImage:
            "radial-gradient(rgba(7,94,84,0.06) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      >
        {/* Welcome Bubble + Visual Asset + Tactile Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22 }}
          className="bg-white rounded-xl rounded-tl-none overflow-hidden max-w-[92%] text-[12.5px] text-[#111827] shadow-sm border border-black/5"
        >
          {flow.welcomeAsset && (
            <div className="relative aspect-[16/9] w-full bg-[#06281E] overflow-hidden">
              <Image
                src={flow.welcomeAsset}
                alt={flow.businessName || "Bot banner"}
                fill
                unoptimized={flow.welcomeAsset.endsWith(".svg")}
                className="object-cover"
              />
            </div>
          )}

          <div className="p-3">
            <FormattedWhatsAppText text={resolveWelcome(flow)} />

            {/* Tactile Interactive Buttons */}
            <div className="mt-2.5 space-y-1.5">
              {flow.options.map((o, i) => (
                <motion.button
                  key={o.id}
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => runOption(o, i)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#075E54]/20 bg-[#075E54]/[0.06] hover:bg-[#25D366]/15 hover:border-[#25D366]/60 px-2.5 py-2 text-left text-[11.5px] font-semibold text-[#075E54] transition-colors shadow-2xs"
                >
                  <span className="truncate">
                    {i + 1}. {o.label || `Option ${i + 1}`}
                  </span>
                  <span className="shrink-0 text-[10px] font-mono opacity-75">
                    {o.effect === "dice-1" || o.effect === "dice-2"
                      ? "🎲"
                      : o.effect === "scratch"
                      ? "🎟️"
                      : o.effect === "wordle"
                      ? "🟩"
                      : o.effect === "confetti"
                      ? "🎉"
                      : "→"}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Interactive Conversation Thread */}
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <div key={entry.id} className="space-y-2">
              {/* User tapped message */}
              <motion.div
                initial={{ opacity: 0, x: 16, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex justify-end"
              >
                <div className="bg-[#DCF8C6] rounded-xl rounded-tr-none px-3 py-1.5 max-w-[80%] text-[12px] text-[#111827] shadow-xs">
                  <p className="font-medium">{entry.optionLabel}</p>
                  <span className="block text-[9px] text-[#075E54]/60 text-right font-mono mt-0.5">
                    {entry.time} ✓✓
                  </span>
                </div>
              </motion.div>

              {/* Bot animated reply bubble */}
              <motion.div
                initial={{ opacity: 0, x: -12, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="relative bg-white rounded-xl rounded-tl-none px-3 py-2.5 max-w-[92%] text-[12.5px] text-[#111827] shadow-sm border border-black/5"
              >
                {entry.effect === "confetti" && <ConfettiBurst active={entry.celebrating} />}

                {/* Live Rolling Dice Animation */}
                {(entry.effect === "dice-1" || entry.effect === "dice-2") && (
                  <RollingDiceWidget
                    count={entry.effect === "dice-2" ? 2 : 1}
                    values={entry.diceValues}
                    rolling={entry.rolling}
                  />
                )}

                {/* Scratch Card Reveal */}
                {entry.effect === "scratch" && (
                  <ScratchRevealWidget revealed={entry.revealed} />
                )}

                {/* 3D Wordle Tile Flip */}
                {entry.effect === "wordle" && (
                  <WordleTileWidget solved={/solved|reset/i.test(entry.replyText)} />
                )}

                {/* Admin Alert Pulse */}
                {entry.effect === "alert" && <AdminAlertPulseWidget />}

                {/* Reply copy */}
                {!entry.rolling && <FormattedWhatsAppText text={entry.replyText} />}

                {/* Re-roll button for dice options */}
                {(entry.effect === "dice-1" || entry.effect === "dice-2") && !entry.rolling && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      const opt = flow.options[entry.optionIndex - 1];
                      if (opt) runOption(opt, entry.optionIndex - 1);
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#075E54] px-3 py-1 text-[10.5px] font-bold text-white hover:brightness-110 transition-all"
                  >
                    <IconDice5 size={13} />
                    Roll Again
                  </motion.button>
                )}

                <span className="block text-[9px] text-slate-400 text-right font-mono mt-1">
                  {entry.time}
                </span>
              </motion.div>
            </div>
          ))}
        </AnimatePresence>

        {/* Animated Typing Indicator */}
        {typing && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1 rounded-xl rounded-tl-none bg-white px-3.5 py-2.5 shadow-xs"
          >
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: dot * 0.12 }}
                className="h-1.5 w-1.5 rounded-full bg-[#075E54]/60"
              />
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* ── Builder ─────────────────────────────────────────────────────────────── */

export function WhatsappBotBuilder() {
  const [activeTemplateId, setActiveTemplateId] = useState<string>("lucky-dice");
  const [flow, setFlow] = useState<BotFlow>(
    BOT_TEMPLATES.find((t) => t.id === "lucky-dice")?.flow ?? DEFAULT_BOT_FLOW
  );
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [muted, setMuted] = useState(false);
  const [triggerSignal, setTriggerSignal] = useState<{ optionId: string; nonce: number } | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<"all" | "free-games" | "paid-games">("all");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [copiedAppText, setCopiedAppText] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch("/api/subscription/status");
        if (res.ok) {
          const json = await res.json();
          if (json.active) setIsSubscribed(true);
        }
      } catch {
        // Guest user
      }
    })();
  }, []);

  const activeTemplate = BOT_TEMPLATES.find((t) => t.id === activeTemplateId) || BOT_TEMPLATES[0];

  const handleSelectTemplate = (template: BotTemplate) => {
    playButtonClick(muted);
    setActiveTemplateId(template.id);
    setFlow(template.flow);
  };

  const set = <K extends keyof BotFlow>(key: K, value: BotFlow[K]) =>
    setFlow((prev) => ({ ...prev, [key]: value }));

  const addOption = () => {
    playButtonClick(muted);
    setFlow((prev) => ({
      ...prev,
      options: [...prev.options, { id: uid(), label: "", reply: "", effect: "none" }],
    }));
  };
  const removeOption = (id: string) => {
    playButtonClick(muted);
    setFlow((prev) => ({ ...prev, options: prev.options.filter((o) => o.id !== id) }));
  };
  const updateOption = (id: string, patch: Partial<BotOption>) =>
    setFlow((prev) => ({ ...prev, options: prev.options.map((o) => (o.id === id ? { ...o, ...patch } : o)) }));

  const testOptionInPhone = (optionId: string) => {
    setTriggerSignal({ optionId, nonce: Date.now() });
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      document.getElementById("whatsapp-live-simulator")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Format text for WhatsApp Business App
  const generateWhatsAppBusinessText = () => {
    const welcome = resolveWelcome(flow);
    const optionsText = flow.options.map((o, i) => `${i + 1}️⃣ *${o.label}*\n${o.reply}`).join("\n\n");
    const notifStatus = flow.notificationsEnabled ? "Enabled (Default)" : "Disabled";
    return `=== WHATSAPP BUSINESS GREETING MESSAGE ===\n${welcome}\n\n${optionsText}\n\n=== FALLBACK ===\n${flow.fallbackMessage}\n\n=== ADMIN NOTIFICATIONS ===\nStatus: ${notifStatus}`;
  };

  const copyForWhatsAppApp = async () => {
    playButtonClick(muted);
    try {
      await navigator.clipboard.writeText(generateWhatsAppBusinessText());
      setCopiedAppText(true);
      setTimeout(() => setCopiedAppText(false), 2500);
    } catch {
      alert("Clipboard copy failed. Please copy manually.");
    }
  };

  const generateNodeJsCode = () => {
    const optionsMap = flow.options
      .map((o, i) => `  "${i + 1}": ${JSON.stringify(o.reply)}`)
      .join(",\n");

    return `// WhatsApp Cloud API Webhook Starter for ${flow.businessName || "My Business"}
// Generated by TechBuddy Bot Builder (https://cataltech.space/tools/whatsapp-bot-builder)
const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const TOKEN = process.env.WHATSAPP_TOKEN || 'YOUR_META_ACCESS_TOKEN';
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || 'YOUR_PHONE_NUMBER_ID';
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'techbuddy_verify_token';
const NOTIFICATIONS_ENABLED = ${flow.notificationsEnabled ? "true" : "false"};

const WELCOME = ${JSON.stringify(resolveWelcome(flow) + "\n\n" + flow.options.map((o, i) => `${i + 1}. ${o.label}`).join("\n"))};
const FALLBACK = ${JSON.stringify(flow.fallbackMessage)};
const REPLIES = {
${optionsMap}
};

app.get('/webhook', (req, res) => {
  if (req.query['hub.verify_token'] === VERIFY_TOKEN) {
    return res.status(200).send(req.query['hub.challenge']);
  }
  return res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const message = entry?.changes?.[0]?.value?.messages?.[0];
    if (message && message.type === 'text') {
      const from = message.from;
      const text = message.text.body.trim();
      let replyText = REPLIES[text] || (text.toLowerCase() === 'hi' ? WELCOME : FALLBACK);

      if (replyText.includes('{roll}')) {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        replyText = replyText.replace(/\\{roll\\}/gi, text === '2' ? \`\${d1} & \${d2}\` : String(d1));
      }

      if (NOTIFICATIONS_ENABLED) {
        console.log(\`[ADMIN ALERT] User \${from} triggered option: \${text}\`);
      }

      await axios.post(
        \`https://graph.facebook.com/v19.0/\${PHONE_NUMBER_ID}/messages\`,
        { messaging_product: 'whatsapp', to: from, text: { body: replyText } },
        { headers: { Authorization: \`Bearer \${TOKEN}\`, 'Content-Type': 'application/json' } }
      );
    }
    res.sendStatus(200);
  } catch (err) {
    console.error('Error sending WhatsApp message:', err.response?.data || err.message);
    res.sendStatus(500);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(\`WhatsApp Bot listening on port \${PORT}\`));
`;
  };

  const handlePremiumExport = (action: () => void) => {
    playButtonClick(muted);
    if (activeTemplate.isPaid && !isSubscribed) {
      setUserEmail(contact || "guest@techbuddy.ng");
      setShowUpgradeModal(true);
      return;
    }
    action();
  };

  const downloadJSON = () => {
    handlePremiumExport(() => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(flow, null, 2));
      const filename = `${(flow.businessName || "whatsapp-bot").toLowerCase().replace(/[^a-z0-9]/g, "-")}-flow.json`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    });
  };

  const downloadNodeJsBot = () => {
    handlePremiumExport(() => {
      const code = generateNodeJsCode();
      const dataStr = "data:text/javascript;charset=utf-8," + encodeURIComponent(code);
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "whatsapp-bot-server.js");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    });
  };

  const submit = async () => {
    playButtonClick(muted);
    const nameErr = validateName(name);
    const contactErr = validateContact(contact || phone);
    if (nameErr || contactErr) {
      setError(nameErr ?? contactErr);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await captureToolLead({
        tool: "whatsapp-bot-builder",
        source: "email-capture",
        email: contact || phone,
        selections: {
          template: activeTemplate.name,
          isPaidGame: activeTemplate.isPaid,
          businessName: flow.businessName,
          optionCount: flow.options.length,
          notificationsEnabled: flow.notificationsEnabled,
          contactName: name,
          contactPhone: phone || contact,
        },
        result: { flow },
      });
      setSent(true);
      playWinFanfare(muted);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTemplates = BOT_TEMPLATES.filter((t) => {
    if (categoryFilter === "free-games") return t.category === "Free Game";
    if (categoryFilter === "paid-games") return t.isPaid;
    return true;
  });

  return (
    <div className="grid lg:grid-cols-[1.22fr_0.9fr] gap-8 items-start">
      {/* ── Builder Form ─────────────────────────────────────────────────── */}
      <div className="space-y-6">
        {/* ── Game Presets & Template Selector with Visual Banners ───────── */}
        <div className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand)]/15 text-[var(--brand)]">
                <IconDeviceGamepad2 size={17} />
              </span>
              <p className="font-heading font-bold text-sm text-[var(--ink)]">
                Choose Bot Style &amp; Game Presets
              </p>
            </div>

            <div className="flex items-center gap-1 bg-[var(--surface-soft)] p-1 rounded-xl border border-[var(--border)] text-xs">
              {(
                [
                  { id: "all", label: "All (6)" },
                  { id: "free-games", label: "Free Games (2)" },
                  { id: "paid-games", label: "Pro Games (3) 👑" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playButtonClick(muted);
                    setCategoryFilter(tab.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all active:scale-95 ${
                    categoryFilter === tab.id
                      ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-[var(--ink-muted)] mb-4 leading-relaxed">
            Tap any preset to load its banner asset, live animations, and sound effects into the WhatsApp simulator.
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {filteredTemplates.map((t) => {
              const isSelected = activeTemplateId === t.id;
              return (
                <motion.button
                  key={t.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleSelectTemplate(t)}
                  className={`text-left rounded-xl border overflow-hidden transition-all flex flex-col ${
                    isSelected
                      ? "border-[var(--brand)] bg-[var(--brand)]/5 ring-2 ring-[var(--brand)]/20 shadow-sm"
                      : "border-[var(--border)] bg-[var(--page)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {/* Visual Asset Banner */}
                  <div className="relative h-24 w-full bg-[#06281E] overflow-hidden border-b border-[var(--border)]">
                    <Image
                      src={t.banner}
                      alt={t.name}
                      fill
                      unoptimized={t.banner.endsWith(".svg")}
                      className="object-cover"
                    />
                    <span
                      className={`absolute top-2 right-2 text-[9px] font-mono uppercase px-2 py-0.5 rounded-full font-bold backdrop-blur-sm ${
                        t.isPaid
                          ? "bg-amber-500/90 text-white"
                          : "bg-emerald-600/90 text-white"
                      }`}
                    >
                      {t.tag}
                    </span>
                  </div>

                  <div className="p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-base">{t.icon}</span>
                      <h4 className="font-heading font-bold text-xs text-[var(--ink)]">
                        {t.name}
                      </h4>
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                      {t.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {activeTemplate.isPaid && (
            <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <IconCrown size={18} className="text-amber-500 shrink-0" />
                <span className="text-[var(--ink)]">
                  <strong>Paid Game Layer Active:</strong> Play &amp; test freely in the simulator. Production webhook export requires TechBuddy Premium.
                </span>
              </div>
              {!isSubscribed && (
                <button
                  type="button"
                  onClick={() => {
                    playButtonClick(muted);
                    setUserEmail(contact || "guest@techbuddy.ng");
                    setShowUpgradeModal(true);
                  }}
                  className="shrink-0 btn-primary h-8 px-3 text-[11px] bg-gradient-to-r from-amber-500 to-amber-600 border-0 text-white shadow-sm flex items-center gap-1"
                >
                  <IconSparkles size={12} />
                  <span>Upgrade</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Your Bot Details ─────────────────────────────────────────────── */}
        <div className="card p-5 sm:p-6">
          <p className="eyebrow mb-3">Your Bot Details</p>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Bot / Business Name
              </label>
              <input
                value={flow.businessName}
                onChange={(e) => set("businessName", e.target.value)}
                placeholder="Adaeze Studios"
                className="w-full bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-muted)] mb-1">
                Welcome Message
              </label>
              <textarea
                value={flow.welcomeMessage}
                onChange={(e) => set("welcomeMessage", e.target.value)}
                rows={3}
                className="w-full bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] py-2 px-3 resize-none"
              />
              <p className="text-[11px] text-[var(--ink-faint)] mt-1">
                Use {"{business}"} for your name, and wrap words in *asterisks* for WhatsApp bold text.
              </p>
            </div>
          </div>
        </div>

        {/* ── Interactive Menu & Game Choices (With Live Effect Pickers) ──── */}
        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="eyebrow mb-0">Menu &amp; Game Interaction Choices</p>
            <button
              type="button"
              onClick={addOption}
              className="btn-ghost h-8 px-3 text-xs active:scale-95"
            >
              <IconPlus size={13} />
              Add option
            </button>
          </div>

          <div className="space-y-3.5">
            {flow.options.map((o, i) => (
              <motion.div
                key={o.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-[var(--border)] rounded-xl p-3.5 bg-[var(--surface-soft)]/70 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand)] text-[10px] font-mono font-bold text-[var(--brand-ink)]">
                      {i + 1}
                    </span>
                    <span className="text-xs font-bold text-[var(--ink)]">
                      Option {i + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => testOptionInPhone(o.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 border border-[#25D366]/35 px-2.5 py-1 text-[11px] font-bold text-[#15803D] dark:text-[#4ADE80] hover:bg-[#25D366] hover:text-white transition-colors"
                    >
                      <IconPlayerPlay size={11} />
                      Test Effect
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => removeOption(o.id)}
                      className="text-[var(--ink-faint)] hover:text-[var(--bad)] transition-colors p-1"
                      aria-label="Remove option"
                    >
                      <IconTrash size={14} />
                    </button>
                  </div>
                </div>

                <input
                  value={o.label}
                  onChange={(e) => updateOption(o.id, { label: e.target.value })}
                  placeholder="Button Label (e.g. Roll 1 Die — Instant 10% Off)"
                  className="w-full bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3"
                />

                <textarea
                  value={o.reply}
                  onChange={(e) => updateOption(o.id, { reply: e.target.value })}
                  placeholder="Bot reply (use {roll} for live randomized dice results)"
                  rows={2}
                  className="w-full bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3 resize-none"
                />

                {/* Animation / Game Effect Selector */}
                <div className="pt-1">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--ink-faint)] mb-1.5">
                    Tap Animation &amp; Effect
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EFFECT_CHOICES.map((ef) => {
                      const active = (o.effect ?? "none") === ef.id;
                      return (
                        <button
                          key={ef.id}
                          type="button"
                          onClick={() => {
                            playButtonClick(muted);
                            updateOption(o.id, { effect: ef.id });
                          }}
                          className={[
                            "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all active:scale-95",
                            active
                              ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)] shadow-2xs"
                              : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50",
                          ].join(" ")}
                        >
                          {ef.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Fallback ────────────────────────────────────────────────────── */}
        <div className="card p-5 sm:p-6">
          <p className="eyebrow mb-3">Fallback (unrecognised replies)</p>
          <textarea
            value={flow.fallbackMessage}
            onChange={(e) => set("fallbackMessage", e.target.value)}
            rows={2}
            className="w-full bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] py-2 px-3 resize-none"
          />
        </div>

        {/* ── Admin Notifications (Active by Default) ─────────────────────── */}
        <div className="card p-5 sm:p-6 border-l-4 border-l-[var(--brand)]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                  flow.notificationsEnabled
                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                    : "bg-[var(--surface-soft)] text-[var(--ink-faint)] border border-[var(--border)]"
                }`}
              >
                {flow.notificationsEnabled ? <IconBell size={18} /> : <IconBellOff size={18} />}
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-heading font-bold text-sm text-[var(--ink)]">
                    Admin Notifications
                  </h3>
                  <span
                    className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-semibold ${
                      flow.notificationsEnabled
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-[var(--border)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {flow.notificationsEnabled ? "Active by Default" : "Turned Off"}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">
                  Every bot sends real-time lead and winner alerts by default unless manually turned off.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={flow.notificationsEnabled}
              onClick={() => {
                playButtonClick(muted);
                set("notificationsEnabled", !flow.notificationsEnabled);
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                flow.notificationsEnabled ? "bg-[#25D366]" : "bg-[var(--border)]"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
                  flow.notificationsEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {flow.notificationsEnabled && (
            <div className="mt-4 pt-4 border-t border-[var(--border)] grid sm:grid-cols-2 gap-3 text-xs text-[var(--ink-muted)]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flow.notificationChannels?.whatsapp ?? true}
                  onChange={(e) =>
                    set("notificationChannels", {
                      whatsapp: e.target.checked,
                      email: flow.notificationChannels?.email ?? true,
                    })
                  }
                  className="rounded border-[var(--border)] text-[#25D366]"
                />
                <span>WhatsApp Admin Alert (Default: ON)</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flow.notificationChannels?.email ?? true}
                  onChange={(e) =>
                    set("notificationChannels", {
                      whatsapp: flow.notificationChannels?.whatsapp ?? true,
                      email: e.target.checked,
                    })
                  }
                  className="rounded border-[var(--border)] text-[var(--brand)]"
                />
                <span>Email Summary Alert (Default: ON)</span>
              </label>
            </div>
          )}
        </div>

        {/* ── Instant Export & Self-Serve Actions ─────────────────────────── */}
        <div className="card p-5 sm:p-6 bg-gradient-to-br from-[var(--surface)] to-[var(--page)] border-2 border-[var(--brand)]/20">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)] font-mono text-xs font-bold">
                ✓
              </span>
              <p className="font-heading font-semibold text-sm text-[var(--ink)]">
                Export &amp; Run Your Bot Flow
              </p>
            </div>
            {activeTemplate.isPaid && !isSubscribed && (
              <span className="flex items-center gap-1 text-[11px] font-mono text-amber-500 font-semibold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                <IconLock size={12} />
                <span>Paid Game Layer</span>
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--ink-muted)] mb-4 leading-relaxed">
            Copy formatted text directly into your free WhatsApp Business App, download JSON, or export ready-to-run Node.js webhook code.
          </p>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={copyForWhatsAppApp}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--page)] px-3 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[#25D366] hover:text-[#25D366] transition-all active:scale-95 shadow-xs"
            >
              {copiedAppText ? <IconCheck size={14} className="text-emerald-500" /> : <IconDeviceMobile size={14} />}
              <span>{copiedAppText ? "Copied!" : "WhatsApp App Text"}</span>
            </button>

            <button
              type="button"
              onClick={downloadJSON}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--page)] px-3 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all active:scale-95 shadow-xs"
            >
              {activeTemplate.isPaid && !isSubscribed ? <IconLock size={14} className="text-amber-500" /> : <IconDownload size={14} />}
              <span>Download JSON</span>
            </button>

            <button
              type="button"
              onClick={downloadNodeJsBot}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--page)] px-3 py-2.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all active:scale-95 shadow-xs"
            >
              {activeTemplate.isPaid && !isSubscribed ? <IconLock size={14} className="text-amber-500" /> : <IconCode size={14} />}
              <span>Node.js Server Code</span>
            </button>
          </div>
        </div>

        {/* ── Official Meta Cloud Deployment ──────────────────────────────── */}
        <div className="card p-5 sm:p-6">
          <p className="eyebrow mb-1">Want TechBuddy to deploy on Meta Cloud API for you?</p>
          <p className="text-sm text-[var(--ink-muted)] mb-4 leading-relaxed">
            Need official green badge verification, automated Paystack/Flutterwave payment links, and multi-agent inbox? Drop your name and email or WhatsApp number below.
          </p>
          {sent ? (
            <div className="flex items-center gap-2 text-[var(--good)] text-sm font-medium">
              <IconCheck size={16} className="shrink-0" />
              <span>Sent! We&apos;ll follow up within 24 hours to launch your WhatsApp bot.</span>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-3 gap-3 mb-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3"
                />
                <input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email or WhatsApp number"
                  className="bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3"
                />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp number (optional)"
                  className="bg-[var(--page)] border border-[var(--border)] rounded-lg text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] py-2 px-3"
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 text-[var(--bad)] text-xs mb-3">
                  <IconAlertCircle size={14} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="btn-primary h-11 px-6 text-sm"
              >
                {submitting ? <IconLoader2 size={16} className="animate-spin" /> : <IconSend size={16} />}
                {submitting ? "Sending…" : "Deploy with TechBuddy Team"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Live Interactive Phone Simulator ─────────────────────────────── */}
      <div className="lg:sticky lg:top-24">
        <div className="text-center mb-3 space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            <IconDice5 size={13} />
            Live Interactive Simulator · Tap any option to roll &amp; play
          </span>
        </div>
        <ChatMock
          flow={flow}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          triggerSignal={triggerSignal}
        />
      </div>

      {/* ── Upgrade Modal ─────────────────────────────────────────────────── */}
      {showUpgradeModal && (
        <UpgradeModal
          email={userEmail}
          feature={GAME_UPGRADE_COPY}
          onClose={() => setShowUpgradeModal(false)}
        />
      )}
    </div>
  );
}
