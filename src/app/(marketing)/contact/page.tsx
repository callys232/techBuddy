import type { Metadata } from "next";
import { HeroTexture } from "@/components/layout/HeroTexture";
import Link from "next/link";
import {
  IconArrowRight,
  IconBrandWhatsapp,
  IconBriefcase,
  IconBulb,
  IconCalendar,
  IconCode,
  IconCoin,
  IconLayoutGrid,
  IconMail,
  IconRocket,
  IconTool,
} from "@tabler/icons-react";
import { ContactForm } from "@/components/sections/ContactForm";
import { LagosClock } from "@/components/contact/LagosClock";
import { SCOPING_WEEK } from "@/content/offers";
import { OFFICE_HOURS } from "@/content/contact";
import { CONTACT_EMAIL, waHref } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact TechBuddy — tell us what you need, we'll point you the right way",
  description:
    "New project, fixing an app, hiring engineers, joining our network or pitching an idea: pick what you need and go straight to the right person. Or just WhatsApp us.",
  keywords: [
    "hire software developer Nigeria", "Lagos software company contact",
    "book discovery call", "app developer quote",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Contact TechBuddy",
    description: "Pick what you need and go straight to the right person, or just WhatsApp us.",
  },
};

const CAL = process.env.NEXT_PUBLIC_CAL_URL;

/** Each need goes to the page and form built for it, not a shared inbox. */
const ROUTES = [
  { icon: IconRocket, title: "Build something new", body: "A website, app or system. Four quick questions, rough price straight away.", href: "/quote", cta: "Start the quote" },
  { icon: IconBulb, title: "Not sure what I need yet", body: `A free call, or a ${SCOPING_WEEK.name} that ends with a written plan and fixed price.`, href: "/contact?topic=scoping-week#message", cta: "Talk it through" },
  { icon: IconTool, title: "Fix what I already have", body: "Outages, slow pages, a developer who disappeared. Get a free health check.", href: "/devops#health-check", cta: "Request a health check" },
  { icon: IconBriefcase, title: "Hire engineers", body: "Vetted engineers added to your team, with us accountable for the work.", href: "/talent#hire", cta: "Tell us the role" },
  { icon: IconLayoutGrid, title: "Launch from a template", body: "Pick a proven design; we customise it and launch it in weeks.", href: "/templates#designs", cta: "Browse designs" },
  { icon: IconCode, title: "I'm an engineer", body: "Join the network we match to paid client projects.", href: "/talent#join", cta: "Apply to join" },
  { icon: IconCoin, title: "Pitch an idea for investment", body: "Equity or revenue-share builds for a few strong founders a year.", href: "/invest", cta: "See if you're a fit" },
];

/** Links can prefill the general form, e.g. /contact?topic=scoping-week */
const TOPICS: Record<string, { department: string; message: string; heading: string }> = {
  "scoping-week": {
    department: "sales",
    heading: `Book a ${SCOPING_WEEK.name}`,
    message: `I'd like to book a ${SCOPING_WEEK.name}. Here's what I want to build:\n\n`,
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const { topic } = await searchParams;
  const prefill = topic ? TOPICS[topic] : undefined;
  const callHref =
    CAL ?? waHref("Hi TechBuddy! I'd like to book a discovery call.");

  return (
    <div className="bg-[var(--page)]">
      {/* ── Opening: WhatsApp first ──────────────────────────────────── */}
      <section className="relative isolate overflow-hidden pt-28 pb-10 sm:pt-36 sm:pb-14">
        <HeroTexture shapes="forest" />
        <div className="shell">
          <p className="eyebrow mb-5">Contact</p>
          <h1 className="h-display max-w-3xl">What do you need? We&apos;ll point you to the right place.</h1>
          <p className="lead mt-5 max-w-2xl">
            Send a message below and a person replies within a working day. If your request is one
            of the common ones further down, its short form gets you a faster, more useful answer.
          </p>

          <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <LagosClock />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 lg:flex">
                <a
                  href={waHref("Hi TechBuddy! I'd like to talk about a project.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-[14px] font-semibold text-white"
                >
                  <IconBrandWhatsapp size={18} /> WhatsApp us
                </a>
                <a href={callHref} target="_blank" rel="noopener noreferrer" className="btn-ghost h-12 px-5 text-[14px]">
                  <IconCalendar size={17} /> Book a free call
                </a>
                {CONTACT_EMAIL && (
                  <a href={`mailto:${CONTACT_EMAIL}`} className="btn-ghost h-12 px-5 text-[14px]">
                    <IconMail size={17} /> Email
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── The message form comes first: it's what most visitors came for ── */}
      <GeneralForm id="message" heading={prefill ? prefill.heading : "Send us a message"} prefill={prefill} />

      {/* ── Router ───────────────────────────────────────────────────── */}
      <section className="pb-[var(--section-y)]">
        <div className="shell">
          <h2 className="h-section mb-2">Or pick a specific request</h2>
          <p className="mb-6 text-[15px] text-[var(--ink-muted)]">Each has a short form that asks the right questions up front.</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROUTES.map(({ icon: Icon, title, body, href, cta }) => (
              <li key={title}>
                <Link
                  href={href}
                  className="group flex h-full gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--brand)]/50 active:bg-[var(--page)]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand)]/10 text-[var(--brand)]">
                    <Icon size={21} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-display text-[1.15rem] leading-snug text-[var(--ink)]">{title}</span>
                    <span className="mt-1 text-[14px] leading-relaxed text-[var(--ink-muted)]">{body}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--brand)]">
                      {cta} <IconArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <a
                href="#message"
                className="group flex h-full min-h-24 flex-col justify-center rounded-2xl border border-dashed border-[var(--border)] p-5 text-[var(--ink-muted)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                <span className="font-display text-[1.15rem] text-[var(--ink)]">Something else</span>
                <span className="mt-1 text-[14px]">Partnerships, press, or support for something we built →</span>
              </a>
            </li>
          </ul>
        </div>
      </section>

    </div>
  );
}

function GeneralForm({
  id,
  heading,
  prefill,
}: {
  id: string;
  heading: string;
  prefill?: { department: string; message: string };
}) {
  return (
    <section id={id} className="scroll-mt-20 pb-[var(--section-y)]">
      <div className="shell">
        <div className="grid gap-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8 lg:grid-cols-[1fr_1.4fr] lg:gap-14 lg:p-10">
          <div>
            <h2 className="h-section">{heading}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-muted)]">
              A person, not a bot, reads every message and replies within a working day.
            </p>
            <p className="mt-6 text-[13px] leading-relaxed text-[var(--ink-faint)]">
              {OFFICE_HOURS.label}
              <br />
              Lagos, Nigeria · working with clients worldwide
            </p>
          </div>
          <ContactForm initialDepartment={prefill?.department} initialMessage={prefill?.message} />
        </div>
      </div>
    </section>
  );
}
