"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconSparkles, IconBellRinging, IconCheck } from "@tabler/icons-react";

/* ── SVG Pip Die Face (1–6) ──────────────────────────────────────────────── */

const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

function DieSvg({
  value,
  highlight = false,
  size = 52,
}: {
  value: number;
  highlight?: boolean;
  size?: number;
}) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="drop-shadow-md select-none"
      aria-label={`Die showing ${value}`}
    >
      <defs>
        <linearGradient id={`dieBg-${highlight ? "gold" : "clean"}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={highlight ? "#FEF3C7" : "#FFFFFF"} />
          <stop offset="100%" stopColor={highlight ? "#FDE68A" : "#E5E7EB"} />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="20"
        fill={`url(#dieBg-${highlight ? "gold" : "clean"})`}
        stroke={highlight ? "#D97706" : "#CBD5E1"}
        strokeWidth="4"
      />
      <rect
        x="10"
        y="10"
        width="80"
        height="34"
        rx="14"
        fill="rgba(255,255,255,0.55)"
      />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={value === 1 ? 11 : 8.5}
          fill={value === 6 || highlight ? "#059669" : "#1E3A8A"}
        />
      ))}
    </svg>
  );
}

/* ── Animated Confetti Particle Burst ────────────────────────────────────── */

const PARTICLES = [
  { x: -64, y: -44, color: "#10B981", rotate: -45, delay: 0 },
  { x: -34, y: -62, color: "#F59E0B", rotate: 35, delay: 0.03 },
  { x: 0,   y: -70, color: "#38BDF8", rotate: -20, delay: 0.01 },
  { x: 36,  y: -60, color: "#F43F5E", rotate: 55, delay: 0.04 },
  { x: 66,  y: -42, color: "#10B981", rotate: -65, delay: 0.02 },
  { x: -56, y: 12,  color: "#F59E0B", rotate: 80, delay: 0.05 },
  { x: 58,  y: 14,  color: "#8B5CF6", rotate: -70, delay: 0.03 },
  { x: -22, y: -38, color: "#25D366", rotate: 25, delay: 0.06 },
  { x: 24,  y: -36, color: "#FBBF24", rotate: -35, delay: 0.02 },
];

export function ConfettiBurst({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-20"
        >
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
              animate={{
                opacity: [1, 1, 0],
                x: p.x,
                y: p.y,
                scale: [0.5, 1.25, 0.7],
                rotate: p.rotate,
              }}
              transition={{ duration: 0.85, delay: p.delay, ease: [0.16, 1, 0.3, 1] }}
              style={{ backgroundColor: p.color }}
              className="absolute h-2.5 w-2.5 rounded-sm shadow-xs"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Live Rolling Dice Stage (1 Die or Double Dice) ──────────────────────── */

export function RollingDiceWidget({
  count = 1,
  values,
  rolling,
}: {
  count?: 1 | 2;
  values: number[];
  rolling: boolean;
}) {
  const [displayVals, setDisplayVals] = useState<number[]>(
    values.length ? values : count === 2 ? [6, 6] : [5]
  );

  useEffect(() => {
    if (!rolling) {
      setDisplayVals(values);
      return;
    }
    const id = setInterval(() => {
      setDisplayVals(
        Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1)
      );
    }, 85);
    return () => clearInterval(id);
  }, [rolling, values, count]);

  const isJackpot =
    !rolling &&
    ((count === 2 && values[0] === values[1]) ||
      (count === 2 && values[0] + values[1] >= 10) ||
      (count === 1 && values[0] >= 5));

  return (
    <div className="relative my-2 rounded-xl bg-gradient-to-br from-[#075E54]/12 via-emerald-500/8 to-amber-500/10 border border-[#075E54]/20 px-3 py-3 flex flex-col items-center justify-center">
      <ConfettiBurst active={isJackpot} />
      <div className="flex items-center justify-center gap-3">
        {displayVals.slice(0, count).map((val, idx) => (
          <motion.div
            key={idx}
            animate={
              rolling
                ? {
                    rotate: idx === 0 ? [0, 140, 290, 360] : [0, -140, -290, -360],
                    y: [0, -14, 3, -9, 0],
                    scale: [1, 1.12, 0.94, 1.06, 1],
                  }
                : {
                    rotate: 0,
                    y: 0,
                    scale: [1.18, 0.95, 1],
                  }
            }
            transition={
              rolling
                ? { duration: 0.45, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }
            }
          >
            <DieSvg value={val} highlight={isJackpot} size={count === 2 ? 46 : 54} />
          </motion.div>
        ))}
      </div>

      <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#075E54]">
        {rolling ? (
          "Rolling dice..."
        ) : count === 2 ? (
          <span className="inline-flex items-center gap-1">
            {isJackpot && <IconSparkles size={11} className="text-amber-500" />}
            Rolled {values[0]} + {values[1]} = {values[0] + values[1]}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1">
            {isJackpot && <IconSparkles size={11} className="text-amber-500" />}
            Landed on {values[0]}!
          </span>
        )}
      </p>
    </div>
  );
}

/* ── Interactive Scratch Card Reveal ─────────────────────────────────────── */

export function ScratchRevealWidget({ revealed }: { revealed: boolean }) {
  return (
    <div className="relative my-2 rounded-xl overflow-hidden border border-amber-500/35 bg-gradient-to-r from-amber-500/15 via-yellow-400/15 to-emerald-500/15 p-2.5 text-center">
      <ConfettiBurst active={revealed} />
      <p className="font-mono text-[9px] uppercase tracking-widest text-amber-700 font-bold mb-1">
        {revealed ? "Scratch Complete · PIN Unlocked" : "Scratching foil..."}
      </p>
      <div className="relative h-7 rounded-lg bg-white border border-amber-400/40 flex items-center justify-center overflow-hidden">
        <span className="font-mono text-xs font-extrabold tracking-widest text-[#111827]">
          7492-3810-5829-1940
        </span>
        <motion.div
          initial={{ x: "0%" }}
          animate={{ x: revealed ? "105%" : "0%" }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-gradient-to-r from-slate-300 via-slate-200 to-slate-400 flex items-center justify-center text-[10px] font-mono font-bold text-slate-600"
        >
          ▓▓ SCRATCHING ▓▓
        </motion.div>
      </div>
    </div>
  );
}

/* ── Animated 3D Wordle Tile Row ─────────────────────────────────────────── */

export function WordleTileWidget({ solved = false }: { solved?: boolean }) {
  const letters = solved
    ? [
        { ch: "R", bg: "#16A34A" },
        { ch: "E", bg: "#16A34A" },
        { ch: "S", bg: "#16A34A" },
        { ch: "E", bg: "#16A34A" },
        { ch: "T", bg: "#16A34A" },
      ]
    : [
        { ch: "R", bg: "#16A34A" },
        { ch: "E", bg: "#CA8A04" },
        { ch: "A", bg: "#374151" },
        { ch: "C", bg: "#374151" },
        { ch: "T", bg: "#374151" },
      ];

  return (
    <div className="relative my-2 flex items-center justify-center gap-1.5 py-1">
      <ConfettiBurst active={solved} />
      {letters.map((tile, idx) => (
        <motion.div
          key={idx}
          initial={{ rotateX: 90, opacity: 0.3 }}
          animate={{ rotateX: 0, opacity: 1 }}
          transition={{ duration: 0.32, delay: idx * 0.09, ease: "easeOut" }}
          style={{ backgroundColor: tile.bg }}
          className="h-8 w-8 rounded-md flex items-center justify-center font-mono text-xs font-extrabold text-white shadow-sm"
        >
          {tile.ch}
        </motion.div>
      ))}
    </div>
  );
}

/* ── Animated Live Admin Alert Pill ──────────────────────────────────────── */

export function AdminAlertPulseWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
      className="my-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 flex items-center gap-2 text-[11px] font-semibold text-emerald-800"
    >
      <motion.span
        animate={{ rotate: [0, -16, 16, -12, 12, 0] }}
        transition={{ duration: 0.55 }}
        className="text-emerald-600 shrink-0"
      >
        <IconBellRinging size={14} />
      </motion.span>
      <span className="truncate">Admin WhatsApp alert dispatched</span>
      <IconCheck size={13} className="text-emerald-600 ml-auto shrink-0" />
    </motion.div>
  );
}
