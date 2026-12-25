"use client";

import { useEffect, useRef } from "react";

const SCRIPT_URL = process.env.NEXT_PUBLIC_AD_SCRIPT_URL;
const ZONE_ID = process.env.NEXT_PUBLIC_AD_ZONE_ID;

/** True once an ad network embed is configured. Points are still only paid
 *  when the network's server-to-server postback confirms the view (see
 *  /api/points/earn/watch-ad/postback), which also needs AD_POSTBACK_SECRET. */
export const AD_NETWORK_CONFIGURED = Boolean(SCRIPT_URL);

declare global {
  interface Window { __tbAdSubId?: string }
}

/**
 * Renders the ad creative for the sponsored-video reward. Works with networks
 * that use the standard <script src> + container `<div data-zone>` embed.
 *
 * `subId` is the watch session id. It must reach the network as its "sub id"
 * (most read a data attribute or a global; adjust to your network's docs) so
 * the network's postback can say which session the confirmed view belongs to.
 */
export function RewardedAdSlot({ className, subId }: { className?: string; subId?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!SCRIPT_URL || !containerRef.current || !subId) return;
    window.__tbAdSubId = subId;
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.dataset.subid = subId;
    containerRef.current.appendChild(script);
    return () => { script.remove(); delete window.__tbAdSubId; };
  }, [subId]);

  if (!SCRIPT_URL) return null;

  return <div ref={containerRef} data-zone={ZONE_ID} data-subid={subId} className={className} />;
}
