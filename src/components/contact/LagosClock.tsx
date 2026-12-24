"use client";

import { useEffect, useState } from "react";
import { OFFICE_HOURS } from "@/content/contact";

function lagosNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const hour = Number(get("hour"));
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { time: `${get("hour")}:${get("minute")}`, hour, day };
}

/** "It's 14:05 in Lagos — we're in now" — tells visitors abroad when to expect a reply. */
export function LagosClock() {
  const [now, setNow] = useState<ReturnType<typeof lagosNow> | null>(null);

  useEffect(() => {
    const tick = () => setNow(lagosNow());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return <p className="text-[14px] text-[var(--ink-muted)]">{OFFICE_HOURS.label}</p>;
  }

  const open =
    OFFICE_HOURS.days.includes(now.day) &&
    now.hour >= OFFICE_HOURS.openHour &&
    now.hour < OFFICE_HOURS.closeHour;

  return (
    <p className="flex items-start gap-2.5 text-[14px] text-[var(--ink-muted)]">
      <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${open ? "bg-[var(--good)]" : "bg-[var(--ink-faint)]"}`} aria-hidden />
      <span>
        It&apos;s <span className="font-semibold text-[var(--ink)] tabular-nums">{now.time}</span> in Lagos.{" "}
        {open ? "We're in now." : "We're out right now, and we'll reply first thing next working day."}
      </span>
    </p>
  );
}
