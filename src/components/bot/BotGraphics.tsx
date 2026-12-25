"use client";

/**
 * The pictures the bot sends. On WhatsApp each of these goes out as an image
 * or a short GIF (the Business API supports both), so the simulator draws them
 * as image bubbles rather than pretending WhatsApp can run live animations.
 */

import { useEffect, useState } from "react";
import type { TemplateId, TileState, WheelPrize } from "@/types/whatsappBot";

/* ── Dice ────────────────────────────────────────────────────────────────── */

const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};

export function DieFace({ value, x = 0, y = 0, size = 100, fill = "#fff", pip = "#0B1B3F", rotate = 0 }: {
  value: number; x?: number; y?: number; size?: number; fill?: string; pip?: string; rotate?: number;
}) {
  const s = size / 100;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} ${size / 2} ${size / 2}) scale(${s})`}>
      <rect x="2" y="6" width="96" height="96" rx="20" fill="rgba(0,0,0,0.25)" />
      <rect x="2" y="2" width="96" height="96" rx="20" fill={fill} />
      {PIPS[value]?.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="9" fill={pip} />)}
    </g>
  );
}

/** A dice roll: tumbles for a moment, then lands on the real result. */
export function DiceImage({ faces, onSettled }: { faces: number[]; onSettled?: () => void }) {
  const [shown, setShown] = useState<number[]>(() => faces.map(() => 1 + Math.floor(Math.random() * 6)));
  const [rolling, setRolling] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = reduce ? undefined : setInterval(() => setShown(faces.map(() => 1 + Math.floor(Math.random() * 6))), 90);
    const stop = setTimeout(() => { clearInterval(tick); setShown(faces); setRolling(false); onSettled?.(); }, reduce ? 0 : 1100);
    return () => { clearInterval(tick); clearTimeout(stop); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per roll
  }, []);

  const two = faces.length === 2;
  return (
    <svg viewBox="0 0 240 150" className="block w-full" role="img" aria-label={rolling ? "Dice rolling" : `Rolled ${faces.join(" and ")}`}>
      <defs>
        <radialGradient id="felt" cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor="#11845B" />
          <stop offset="1" stopColor="#0A4D36" />
        </radialGradient>
      </defs>
      <rect width="240" height="150" fill="url(#felt)" />
      <circle cx="36" cy="30" r="3" fill="#FFD23F" opacity=".8" />
      <circle cx="206" cy="120" r="4" fill="#FF6FB5" opacity=".8" />
      <circle cx="210" cy="28" r="2.5" fill="#fff" opacity=".6" />
      <g className={rolling ? "bot-dice-tumble" : "bot-dice-land"}>
        {two ? (
          <>
            <DieFace value={shown[0]} x={42} y={30} size={74} rotate={rolling ? -14 : -6} />
            <DieFace value={shown[1]} x={126} y={42} size={74} fill="#FFD23F" rotate={rolling ? 16 : 8} />
          </>
        ) : (
          <DieFace value={shown[0]} x={78} y={28} size={86} rotate={rolling ? 12 : 0} />
        )}
      </g>
      {!rolling && (
        <text x="120" y="142" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff" opacity=".9" fontFamily="system-ui, sans-serif">
          {two ? `${faces[0]} + ${faces[1]} = ${faces[0] + faces[1]}` : `You rolled ${faces[0]}`}
        </text>
      )}
    </svg>
  );
}

/* ── Word game grid ──────────────────────────────────────────────────────── */

const TILE: Record<TileState, string> = { hit: "#16A34A", near: "#D99A06", miss: "#3F4654" };

export function WordGrid({ rows, animateLast = true }: { rows: { word: string; states: TileState[] }[]; animateLast?: boolean }) {
  const size = 34, gap = 5;
  const w = 5 * size + 4 * gap + 24;
  const h = 6 * size + 5 * gap + 24;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" role="img" aria-label={`Guesses so far: ${rows.map((r) => r.word).join(", ") || "none"}`}>
      <rect width={w} height={h} fill="#111827" />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => {
          const row = rows[r];
          const x = 12 + c * (size + gap);
          const y = 12 + r * (size + gap);
          const flip = animateLast && row && r === rows.length - 1;
          return (
            <g key={`${r}-${c}`} className={flip ? "bot-tile-flip" : undefined} style={flip ? { animationDelay: `${c * 120}ms`, transformOrigin: `${x + size / 2}px ${y + size / 2}px` } : undefined}>
              <rect x={x} y={y} width={size} height={size} rx="5" fill={row ? TILE[row.states[c]] : "none"} stroke={row ? "none" : "#374151"} strokeWidth="2" />
              {row && (
                <text x={x + size / 2} y={y + size / 2 + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">
                  {row.word[c]}
                </text>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
}

/* ── Prize wheel ─────────────────────────────────────────────────────────── */

const WHEEL_COLORS = ["#2B4BFF", "#FF3D8B", "#18E07A", "#FFC21A", "#8B5CFF", "#38BDF8", "#FF5A1F", "#C6FF4D"];

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1} Z`;
}

/** Spins and stops with the winning slice under the pointer. */
export function WheelImage({ prizes, winner, onSettled, spin = true }: { prizes: WheelPrize[]; winner: number; onSettled?: () => void; spin?: boolean }) {
  const seg = 360 / prizes.length;
  const target = 360 * 5 + (360 - (winner + 0.5) * seg);
  const [angle, setAngle] = useState(spin ? 0 : target % 360);

  useEffect(() => {
    if (!spin) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const raf = requestAnimationFrame(() => setAngle(target));
    const done = setTimeout(() => onSettled?.(), reduce ? 50 : 3300);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per spin
  }, []);

  const cx = 120, cy = 112, r = 88;
  return (
    <svg viewBox="0 0 240 220" className="block w-full" role="img" aria-label={`Prize wheel landing on ${prizes[winner]?.label}`}>
      <rect width="240" height="220" fill="#1E0E47" />
      <circle cx={cx} cy={cy} r={r + 8} fill="#FFD23F" />
      <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: spin ? "transform 3.2s cubic-bezier(.12,.72,.18,1)" : undefined }}>
        {prizes.map((p, i) => {
          const a0 = (i * seg * Math.PI) / 180;
          const a1 = ((i + 1) * seg * Math.PI) / 180;
          const mid = (i + 0.5) * seg;
          const label = p.label.length > 13 ? `${p.label.slice(0, 12)}…` : p.label;
          return (
            <g key={p.id}>
              <path d={arc(cx, cy, r, a0, a1)} fill={WHEEL_COLORS[i % WHEEL_COLORS.length]} stroke="#1E0E47" strokeWidth="2" />
              <text
                x={cx} y={cy - r + 22} textAnchor="middle" fontSize="9.5" fontWeight="800"
                fill={["#FFC21A", "#C6FF4D", "#18E07A", "#38BDF8"].includes(WHEEL_COLORS[i % WHEEL_COLORS.length]) ? "#14112B" : "#fff"}
                transform={`rotate(${mid} ${cx} ${cy})`} fontFamily="system-ui, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r="15" fill="#fff" />
      <circle cx={cx} cy={cy} r="6" fill="#1E0E47" />
      <path d={`M${cx - 11} 10 L${cx + 11} 10 L${cx} 34 Z`} fill="#fff" stroke="#1E0E47" strokeWidth="2" />
    </svg>
  );
}

/* ── Quiz score card ─────────────────────────────────────────────────────── */

export function ScoreCard({ score, total, passed }: { score: number; total: number; passed: boolean }) {
  const c = 2 * Math.PI * 40;
  return (
    <svg viewBox="0 0 240 150" className="block w-full" role="img" aria-label={`Scored ${score} out of ${total}`}>
      <rect width="240" height="150" fill={passed ? "#052A18" : "#3D0820"} />
      <g transform="translate(70 75) rotate(-90)">
        <circle r="40" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="10" />
        <circle r="40" fill="none" stroke={passed ? "#18E07A" : "#FF3D8B"} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / total)} />
      </g>
      <text x="70" y="82" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">{score}/{total}</text>
      <text x="132" y="68" fontSize="15" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">{passed ? "You passed!" : "So close!"}</text>
      <text x="132" y="88" fontSize="10.5" fill="rgba(255,255,255,.75)" fontFamily="system-ui, sans-serif">{passed ? "Reward unlocked" : "Try again tomorrow"}</text>
    </svg>
  );
}

/* ── Template thumbnails for the picker ──────────────────────────────────── */

export function TemplateArt({ id }: { id: TemplateId }) {
  switch (id) {
    case "menu":
      return (
        <svg viewBox="0 0 200 120" className="block h-full w-full" aria-hidden>
          <rect width="200" height="120" fill="#052A18" />
          <rect x="22" y="18" width="110" height="34" rx="12" fill="#18E07A" />
          <circle cx="44" cy="35" r="4" fill="#052A18" /><circle cx="58" cy="35" r="4" fill="#052A18" /><circle cx="72" cy="35" r="4" fill="#052A18" />
          {[0, 1, 2].map((i) => <rect key={i} x="22" y={60 + i * 17} width="110" height="13" rx="6.5" fill="none" stroke="#C6FF4D" strokeWidth="2" />)}
          <rect x="140" y="70" width="40" height="22" rx="10" fill="#C6FF4D" />
        </svg>
      );
    case "dice":
      return (
        <svg viewBox="0 0 200 120" className="block h-full w-full" aria-hidden>
          <rect width="200" height="120" fill="#0A4D36" />
          <DieFace value={5} x={42} y={24} size={62} rotate={-10} />
          <DieFace value={3} x={104} y={34} size={62} fill="#FFD23F" rotate={12} />
        </svg>
      );
    case "trivia":
      return (
        <svg viewBox="0 0 200 120" className="block h-full w-full" aria-hidden>
          <rect width="200" height="120" fill="#1E0E47" />
          <rect x="30" y="16" width="140" height="26" rx="8" fill="#8B5CFF" />
          <text x="100" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">Q1 of 3</text>
          {["A", "B", "C"].map((l, i) => (
            <g key={l}>
              <rect x="30" y={50 + i * 20} width="140" height="15" rx="7.5" fill={i === 1 ? "#18E07A" : "rgba(255,255,255,.14)"} />
              <text x="42" y={61 + i * 20} fontSize="10" fontWeight="800" fill={i === 1 ? "#052A18" : "#fff"} fontFamily="system-ui, sans-serif">{l}</text>
            </g>
          ))}
        </svg>
      );
    case "word":
      return (
        <svg viewBox="0 0 200 120" className="block h-full w-full" aria-hidden>
          <rect width="200" height="120" fill="#111827" />
          {"BREAD".split("").map((ch, i) => (
            <g key={i}>
              <rect x={22 + i * 32} y="22" width="28" height="28" rx="5" fill={["#3F4654", "#D99A06", "#D99A06", "#D99A06", "#3F4654"][i]} />
              <text x={36 + i * 32} y="42" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">{"PEARL"[i]}</text>
              <rect x={22 + i * 32} y="56" width="28" height="28" rx="5" fill="#16A34A" />
              <text x={36 + i * 32} y="76" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">{ch}</text>
            </g>
          ))}
        </svg>
      );
    case "wheel":
      return (
        <svg viewBox="0 0 200 120" className="block h-full w-full" aria-hidden>
          <rect width="200" height="120" fill="#1E0E47" />
          <circle cx="100" cy="64" r="48" fill="#FFD23F" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={arc(100, 64, 43, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3)} fill={WHEEL_COLORS[i]} stroke="#1E0E47" strokeWidth="1.5" />
          ))}
          <circle cx="100" cy="64" r="8" fill="#fff" />
          <path d="M92 8 L108 8 L100 24 Z" fill="#fff" />
        </svg>
      );
  }
}
