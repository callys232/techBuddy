"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { recordAttribution } from "@/lib/attribution";

/** Fires a pageview on every App Router navigation. The previous version only
 *  listened for `popstate`, which <Link> navigations never fire — so after the
 *  landing page, every page a visitor clicked through to went untracked. */
function PageviewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    recordAttribution();
    if (posthog.__loaded) posthog.capture("$pageview");
  }, [pathname, searchParams]);

  return null;
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key  = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://app.posthog.com";

    if (!key) return;

    posthog.init(key, {
      api_host:          host,
      capture_pageview:  false, // PageviewTracker handles it, including client-side navigations
      capture_pageleave: true,
      persistence:       "localStorage",
      respect_dnt:       true,
    });
    // The tracker's first effect can run before init; send the landing view here.
    posthog.capture("$pageview");
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <PageviewTracker />
      </Suspense>
      {children}
    </>
  );
}
