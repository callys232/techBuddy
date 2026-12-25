import type { Metadata } from "next";
import { StoreContent } from "@/components/sections/StoreContent";
import { HAS_SUPABASE } from "@/lib/supabase/client";

export const metadata: Metadata = {
  alternates: { canonical: "/store" },
  title: "Store — Unlock Tools & Templates With Points",
  description: "Spend your TechBuddy points on premium template unlocks, tool access, and downloadable resources. Fund your account with crypto to top up.",
  robots: { index: false, follow: false },
};

export default function StorePage() {
  return (
    <div className="min-h-screen bg-[var(--page)]">
      <section className="px-[var(--container-px)] pt-28 sm:pt-32 pb-[var(--section-y)]">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow mb-4">Points store</p>
          <h1 className="h-display mb-3">
            Spend your points
          </h1>
          <p className="text-[var(--ink-muted)] max-w-xl mb-10 leading-relaxed">
            Unlock premium tools and templates without a subscription. Earn points by watching short sponsored videos in your dashboard, or top up with crypto.
          </p>
          {HAS_SUPABASE ? (
            <StoreContent />
          ) : (
            <div className="card p-8 text-center text-sm text-[var(--ink-muted)]">
              The store opens once accounts are switched on. Until then, every free tool works without signing in.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
