import type { Metadata } from "next";
import Link from "next/link";
import { FREE_TOOLS } from "@/mock/tools";
import { PageVectors } from "@/components/bg/PageVectors";
import { RevealSection } from "@/components/ui/ScrollReveal";
import { ToolsDirectory } from "@/components/sections/ToolsDirectory";
import { OG_IMAGE } from "@/lib/og";

export const metadata: Metadata = {
  title: "Free & Premium Tools — WhatsApp Bot Builder, Cost Estimator, Invoice Generator & More",
  description:
    `${FREE_TOOLS.length} simple tools for founders, businesses and job seekers: WhatsApp bot builder, Paystack vs Flutterwave calculator, project cost estimator, invoice generator, resume maker, and more. Free tools need no sign-up.`,
  keywords: [
    "whatsapp bot builder", "project cost estimator", "tech stack picker",
    "free website audit", "paystack vs flutterwave calculator",
    "invoice generator", "qr code generator", "business name generator",
    "cover letter generator", "AI business plan generator",
  ],
  openGraph: {
    images: [OG_IMAGE],
    title: "Free & Premium Tools for Builders | TechBuddy",
    description: "Use any free tool instantly — no sign-up required. Upgrade only when you want Premium AI.",
  },
};

const FREE_COUNT = FREE_TOOLS.filter((t) => !t.premium).length;

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-[var(--page)]">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-[var(--container-px)] pt-10 pb-8 sm:pt-14 sm:pb-10 text-center">
        <PageVectors variant="center" intensity={0.45} />
        <div className="relative z-10 max-w-2xl mx-auto">
          <p className="eyebrow justify-center mb-3">
            {FREE_COUNT} Free Self-Serve Solutions · No Sign-Up
          </p>
          <h1 className="h-display mb-4">
            Pick a Problem. Solve It Free in Minutes.
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
            Whether you&apos;re comparing Paystack vs Flutterwave fees, designing a WhatsApp sales bot, budgeting an app, or creating an invoice—start right now with zero sign-up.
          </p>
        </div>
      </section>

      {/* ── Interactive Searchable Directory ─────────────────────────────── */}
      <section className="px-[var(--container-px)] pb-16">
        <ToolsDirectory />
      </section>

      {/* ── Compact Bottom CTA ───────────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <section className="px-[var(--container-px)] py-14 bg-[var(--surface)] text-center border-t border-[var(--border)]">
          <div className="max-w-xl mx-auto">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[var(--ink)] mb-2">
              Want us to build or deploy it for you?
            </h2>
            <p className="text-sm text-[var(--ink-muted)] mb-6">
              Our tools help you plan in minutes. When you&apos;re ready, we&apos;ll scope and ship the real product.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/quote" className="btn-primary h-11 px-7 text-sm">
                Get a detailed quote →
              </Link>
              <Link href="/store" className="btn-ghost h-11 px-7 text-sm">
                Browse Premium Store
              </Link>
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
