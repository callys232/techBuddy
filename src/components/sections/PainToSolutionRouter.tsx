"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  IconBrandWhatsapp,
  IconCreditCard,
  IconRocket,
  IconAlertTriangle,
  IconSettingsAutomation,
  IconArrowRight,
  IconCheck,
  IconX,
  IconSparkles,
} from "@tabler/icons-react";

const WA = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347070994391";

interface PainSolution {
  id: string;
  chip: string;
  shortChip: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  pain: string;
  solutionTitle: string;
  solutionDesc: string;
  outcomes: string[];
  freeTool: { label: string; href: string; time: string };
  service: { label: string; href: string; startingFrom: string };
  waMessage: string;
}

const PAIN_SOLUTIONS: PainSolution[] = [
  {
    id: "whatsapp",
    chip: "Losing WhatsApp leads",
    shortChip: "WhatsApp DMs",
    icon: IconBrandWhatsapp,
    pain: "Customers message at night or peak hours and buy elsewhere because nobody replied fast enough.",
    solutionTitle: "24/7 WhatsApp Sales & Booking Bot",
    solutionDesc:
      "Auto-reply menus, instant price quotes, automated Paystack/Flutterwave payment links, and instant admin lead alerts.",
    outcomes: [
      "Replies in under 1 second, 24/7",
      "Instant transfer verification — no chasing screenshots",
      "Sends hot leads straight to your WhatsApp",
    ],
    freeTool: {
      label: "Design your bot free",
      href: "/tools/whatsapp-bot-builder",
      time: "~2 min",
    },
    service: {
      label: "WhatsApp Business API",
      href: "/services/whatsapp-api",
      startingFrom: "from ₦250k",
    },
    waMessage:
      "Hi TechBuddy! I want to stop losing WhatsApp leads and automate my replies & payments.",
  },
  {
    id: "payments",
    chip: "Chasing payment screenshots",
    shortChip: "Payments",
    icon: IconCreditCard,
    pain: "Confirming bank transfers manually wastes hours, delays fulfillment, and leaks revenue to high gateway fees.",
    solutionTitle: "Automated Payment Links & Transfer Verification",
    solutionDesc:
      "Seamless Paystack & Flutterwave checkout with instant webhook verification, automatic receipts, and clean reconciliation.",
    outcomes: [
      "Automated payment links & instant transfer verification",
      "Zero fake alerts or screenshot chasing",
      "Lower processing fees at your real monthly volume",
    ],
    freeTool: {
      label: "Compare Paystack vs Flutterwave",
      href: "/tools/fintech-fees-calculator",
      time: "~30 sec",
    },
    service: {
      label: "Fintech & Payments",
      href: "/services/fintech-payments",
      startingFrom: "from ₦350k",
    },
    waMessage:
      "Hi TechBuddy! I want automated payment links and instant transfer verification (Paystack/Flutterwave) for my business.",
  },
  {
    id: "build",
    chip: "Need an app or website",
    shortChip: "Build App",
    icon: IconRocket,
    pain: "You have a product idea or growing business, but don't know what it costs, what to build first, or who to trust.",
    solutionTitle: "Scoped MVP Built in 4–6 Weeks",
    solutionDesc:
      "We help cut scope to what actually makes money, give you a clear Naira & USD budget, and ship weekly visible milestones.",
    outcomes: [
      "Fast web & mobile apps built for real networks",
      "Full source code & IP ownership from day one",
      "Transparent milestone delivery with 3-month support",
    ],
    freeTool: {
      label: "Estimate build cost free",
      href: "/tools/cost-estimator",
      time: "~30 sec",
    },
    service: {
      label: "Web & Mobile Development",
      href: "/services/web-development",
      startingFrom: "from ₦200k",
    },
    waMessage:
      "Hi TechBuddy! I want to build a web/mobile product and need a clear scope and budget.",
  },
  {
    id: "fix",
    chip: "Slow or breaking tech",
    shortChip: "Fix & Scale",
    icon: IconAlertTriangle,
    pain: "Your current site or app loads slowly, goes down during traffic spikes, or has hidden security gaps.",
    solutionTitle: "Tech Audit, Security & Cloud Scaling",
    solutionDesc:
      "We find the exact bottlenecks slowing conversions or risking outages and fix them without forcing an expensive rebuild.",
    outcomes: [
      "Performance, SEO, security & code audit in 48 hrs",
      "Automated CI/CD & uptime monitoring",
      "NDPR & OWASP security hardening",
    ],
    freeTool: {
      label: "Request a free tech audit",
      href: "/tools/free-audit",
      time: "~30 sec",
    },
    service: {
      label: "Tech Audit & DevOps",
      href: "/services/tech-audit",
      startingFrom: "from ₦200k",
    },
    waMessage:
      "Hi TechBuddy! My existing site/app is slow or unreliable and I need help fixing and scaling it.",
  },
  {
    id: "manual",
    chip: "Too much manual admin",
    shortChip: "Automate",
    icon: IconSettingsAutomation,
    pain: "Your team spends hours copying data across spreadsheets, sending invoices manually, and answering repeat questions.",
    solutionTitle: "AI & Internal Workflow Automation",
    solutionDesc:
      "Custom dashboards, automated invoicing, AI support assistants, and document pipelines that give your team back hours every day.",
    outcomes: [
      "Replaces scattered spreadsheets with one system",
      "AI trained on your real docs & FAQs",
      "Instant PDF invoices, reports & alerts",
    ],
    freeTool: {
      label: "Generate an invoice free",
      href: "/tools/invoice-generator",
      time: "~1 min",
    },
    service: {
      label: "AI & Workflow Automation",
      href: "/services/ai-integration",
      startingFrom: "from ₦400k",
    },
    waMessage:
      "Hi TechBuddy! I want to automate repetitive manual work and spreadsheets for my team.",
  },
];

export function PainToSolutionRouter() {
  const [activeId, setActiveId] = useState<string>(PAIN_SOLUTIONS[0].id);
  const current = PAIN_SOLUTIONS.find((p) => p.id === activeId) ?? PAIN_SOLUTIONS[0];

  return (
    <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 sm:p-6 shadow-xl relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-[var(--brand)]" />
          <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
            Step 1: Pick your biggest headache
          </span>
        </div>
        <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
          Instant match
        </span>
      </div>

      {/* Pain Point Selector Pills */}
      <div className="mt-3.5 flex flex-wrap gap-1.5 sm:gap-2">
        {PAIN_SOLUTIONS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={[
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all active:scale-95",
                active
                  ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)] shadow-xs"
                  : "border-[var(--border)] bg-[var(--page)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50 hover:text-[var(--ink)]",
              ].join(" ")}
            >
              <Icon size={14} className="shrink-0" />
              <span className="sm:hidden">{item.shortChip}</span>
              <span className="hidden sm:inline">{item.chip}</span>
            </button>
          );
        })}
      </div>

      {/* Pain → Solution Breakdown with smooth cross-fade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          <div className="mt-4 space-y-3">
            {/* The Pain */}
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.04] px-3.5 py-2.5 flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-500 mt-0.5">
                <IconX size={12} />
              </span>
              <div className="text-xs leading-relaxed">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-500 block mb-0.5">
                  The Pain
                </span>
                <span className="text-[var(--ink)]/85">{current.pain}</span>
              </div>
            </div>

            {/* The Solution */}
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.04] p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Our Solution
                </span>
                <span className="font-mono text-[11px] font-semibold text-[var(--ink)] bg-[var(--surface)] border border-[var(--border)] rounded-full px-2.5 py-0.5">
                  {current.service.startingFrom}
                </span>
              </div>

              <h2 className="font-heading text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                {current.solutionTitle}
              </h2>
              <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                {current.solutionDesc}
              </p>

              <ul className="mt-3 space-y-1.5">
                {current.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-xs text-[var(--ink)]/85">
                    <IconCheck size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Dual Action Bar: Free Self-Serve Tool OR Done-For-You */}
          <div className="mt-4 pt-3.5 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link
              href={current.freeTool.href}
              className="btn-primary h-10 px-4 text-xs justify-between"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <IconSparkles size={14} className="shrink-0" />
                <span className="truncate">{current.freeTool.label}</span>
              </span>
              <span className="font-mono text-[10px] opacity-80 shrink-0">
                {current.freeTool.time}
              </span>
            </Link>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href={current.service.href}
                className="btn-ghost h-10 px-3 text-xs truncate"
              >
                <span>Service</span>
                <IconArrowRight size={13} />
              </Link>
              <a
                href={`https://wa.me/${WA}?text=${encodeURIComponent(current.waMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#25D366] text-white text-xs font-semibold px-3 hover:opacity-90 active:scale-95 transition-all"
              >
                <IconBrandWhatsapp size={15} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
