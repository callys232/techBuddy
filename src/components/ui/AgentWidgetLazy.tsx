"use client";

import dynamic from "next/dynamic";

/** The chat assistant (and framer-motion with it) loads in its own file
 *  after the page is up, so it never delays the first paint. */
export const AgentWidgetLazy = dynamic(
  () => import("@/components/ui/AgentWidget").then((m) => m.AgentWidget),
  { ssr: false },
);
