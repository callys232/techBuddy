"use client";

import { useEffect, useState } from "react";

/** Each word has a bright colour for dark mode and a deeper one that stays
 *  readable on the light theme's white background. */
const WORDS = [
  { text: "website", color: "#38BDF8", light: "#0369A1" },
  { text: "app", color: "#8B5CFF", light: "#6D28D9" },
  { text: "payment flow", color: "#18E07A", light: "#047857" },
  { text: "WhatsApp bot", color: "#FF6FB5", light: "#BE185D" },
  { text: "dashboard", color: "#FFC21A", light: "#B45309" },
];

/** The changing word in the hero headline. Screen readers get the static
 *  sentence from the h1; this part is visual only. */
export function HeroRotator() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % WORDS.length), 2400);
    return () => window.clearInterval(id);
  }, []);

  const w = WORDS[i];
  return (
    <span aria-hidden className="relative block h-[1.08em] overflow-hidden">
      <span
        key={w.text}
        className="hero-word block whitespace-nowrap"
        style={{ ["--w-dark" as string]: w.color, ["--w-light" as string]: w.light }}
      >
        {w.text}
        <span className="hero-caret" />
      </span>
    </span>
  );
}
