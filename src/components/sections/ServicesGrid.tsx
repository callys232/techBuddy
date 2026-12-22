"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  IconArrowRight,
  IconCode,
  IconCreditCard,
  IconDeviceMobile,
  IconMessageCircle,
  IconRobot,
  IconServer,
  IconSparkles,
} from "@tabler/icons-react";

interface ServiceItem {
  pain: string;
  title: string;
  body: string;
  startingFrom: string;
  icon: React.ComponentType<{ size?: number }>;
  href: string;
  bullet?: string;
  callout?: { text: string; href: string };
}

const services: ServiceItem[] = [
  {
    pain: "Losing leads when nobody replies on WhatsApp?",
    title: "WhatsApp workflows & bots",
    body: "24/7 automated replies, multi-choice service menus, lead alerts, and guided customer journeys inside WhatsApp.",
    startingFrom: "from ₦250k",
    icon: IconMessageCircle,
    href: "/services/whatsapp-api",
    bullet: "Automated payment links & instant transfer verification (Paystack & Flutterwave)—no more chasing payment screenshots.",
    callout: {
      text: "Compare transaction fees on our Fintech Fees Calculator →",
      href: "/tools/fintech-fees-calculator",
    },
  },
  {
    pain: "Still confirming bank transfers manually?",
    title: "Payments and fintech",
    body: "Checkout flows, subscriptions, automatic reconciliation, and rock-solid webhook verification.",
    startingFrom: "from ₦350k",
    icon: IconCreditCard,
    href: "/services/fintech-payments",
    bullet: "Automated payment links & instant transfer verification (Paystack & Flutterwave)—no more chasing payment screenshots.",
    callout: {
      text: "Compare Paystack vs Flutterwave rates free →",
      href: "/tools/fintech-fees-calculator",
    },
  },
  {
    pain: "Outgrown spreadsheets or a broken website?",
    title: "Business web platforms",
    body: "Customer portals, internal operations dashboards, marketplaces, and fast SaaS web applications.",
    startingFrom: "from ₦200k",
    icon: IconCode,
    href: "/services/web-development",
  },
  {
    pain: "Customers struggling on mobile browsers?",
    title: "Mobile apps (iOS & Android)",
    body: "Lightweight, offline-capable apps built for real-world networks and everyday devices.",
    startingFrom: "from ₦800k",
    icon: IconDeviceMobile,
    href: "/services/mobile-apps",
  },
  {
    pain: "Team buried in repetitive manual tasks?",
    title: "Automation and AI",
    body: "Practical AI for customer support, document extraction, knowledge search, and daily operations.",
    startingFrom: "from ₦400k",
    icon: IconRobot,
    href: "/services/ai-integration",
  },
  {
    pain: "Site slowing down or crashing on launch day?",
    title: "Audit, security & scaling",
    body: "CI/CD pipelines, uptime monitoring, NDPR security hardening, and traffic scaling without a full rebuild.",
    startingFrom: "from ₦200k",
    icon: IconServer,
    href: "/services/devops",
  },
];

export function ServicesGrid() {
  return (
    <section className="relative py-[var(--section-y)]">
      <div className="mx-auto max-w-7xl px-[var(--container-px)]">
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">Pain Point → Solution</p>
            <h2 className="h-section">Find your bottleneck. Here&apos;s how we fix it.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-muted)]">
              Every service starts with a real operational headache. We recommend the smallest useful solution and build it right the first time.
            </p>
          </div>
          <Link href="/services" className="link-underline shrink-0 text-sm font-semibold">
            Explore all services <IconArrowRight className="ml-1 inline" size={14} />
          </Link>
        </div>

        {/* Each box jumps into view as the user scrolls */}
        <div className="service-grid">
          {services.map(({ pain, title, body, startingFrom, icon: Icon, href, bullet, callout }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 32, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{
                duration: 0.45,
                delay: (index % 3) * 0.08,
                ease: [0.21, 1.02, 0.49, 0.99],
              }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="h-full"
            >
              <div className="service-card group h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="service-card-icon"><Icon size={21} /></span>
                    <span className="font-mono text-[11px] font-semibold text-[var(--ink-muted)] bg-[var(--page)] border border-[var(--border)] rounded-full px-2.5 py-0.5">
                      {startingFrom}
                    </span>
                  </div>

                  {/* User Pain Point first */}
                  <p className="mt-5 text-xs font-semibold text-rose-500/90 dark:text-rose-400">
                    {pain}
                  </p>

                  {/* Our Solution */}
                  <h3 className="mt-1.5 font-heading text-lg font-semibold text-[var(--ink)]">
                    <Link href={href} className="hover:text-[var(--brand)] transition-colors">
                      {title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">{body}</p>

                  {/* Feature Highlight & Callout */}
                  {bullet && (
                    <div className="mt-4 pt-3.5 border-t border-[var(--border)] text-xs space-y-2 bg-[var(--surface-soft)]/50 p-3 rounded-lg">
                      <p className="flex items-start gap-1.5 font-medium text-[var(--ink)] leading-snug">
                        <span className="text-[var(--good)] shrink-0 font-bold">✓</span>
                        <span>{bullet}</span>
                      </p>
                      {callout && (
                        <p className="pt-1">
                          <Link
                            href={callout.href}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand)] hover:underline"
                          >
                            <IconSparkles size={12} className="shrink-0 text-amber-500" />
                            <span>{callout.text}</span>
                          </Link>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-2">
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand)] group-hover:gap-2 transition-all"
                  >
                    <span>See the solution</span>
                    <IconArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
