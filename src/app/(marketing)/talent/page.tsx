import type { Metadata } from "next";
import { CtaBand } from "@/components/layout/CtaBand";
import Link from "next/link";
import { IconBriefcase, IconCode, IconArrowRight } from "@tabler/icons-react";
import { PageHero } from "@/components/layout/PageHero";
import { EnquirySection } from "@/components/forms/EnquirySection";
import { GeoArt, PALETTE_TINT } from "@/components/art/GeoArt";
import { TOOL_PAGES } from "@/content/toolPages";
import { RevealSection } from "@/components/ui/ScrollReveal";


const CAREER_TOOLS = Object.values(TOOL_PAGES).filter((t) => t.audience === "career");

export const metadata: Metadata = {
  alternates: { canonical: "/talent" },
  title: "Talent — Hire engineers through TechBuddy, or join our network",
  description:
    "Need extra hands on your product? We match you with engineers we've vetted ourselves and stay accountable for the work. Engineers: apply to join our project network.",
  keywords: [
    "hire developers Nigeria", "hire remote engineers Africa", "staff augmentation Lagos",
    "freelance developer jobs Nigeria", "join developer network",
  ],
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    title: "Hire engineers through TechBuddy, or join our network",
    description: "Vetted engineers for your team, with TechBuddy accountable for the work.",
  },
};

const ROLES = [
  { title: "Full-stack engineer", stack: "Next.js · Node.js · PostgreSQL" },
  { title: "Mobile developer", stack: "React Native · Expo" },
  { title: "DevOps engineer", stack: "Docker · Terraform · AWS / GCP" },
  { title: "Product designer", stack: "Figma · prototyping · UX research" },
  { title: "Backend engineer", stack: "Node.js · Python · Go" },
  { title: "QA engineer", stack: "Playwright · Cypress" },
];

const WHY_HIRE = [
  { title: "We vet them, so you don't have to", body: "Every engineer passes a practical technical review and a call with us before we suggest them." },
  { title: "We stay accountable", body: "You're not left alone with a stranger. If it isn't working, we replace them or fix it." },
  { title: "Flexible terms", body: "A few weeks of extra capacity or a long-term team member. Scale up or down monthly." },
];

export default function TalentPage() {
  return (
    <div className="bg-[var(--page)]">
      <PageHero
        art={{ motif: "orbit", palette: "forest", label: "Careers at TechBuddy" }}
        eyebrow="Talent"
        title={<>Extra engineers for your team, <span className="text-[var(--brand)]">without the hiring gamble.</span></>}
        lead="Tell us the role. We suggest engineers we've vetted, and we stay accountable for the work."
        primary={{ label: "Hire engineers", href: "#hire" }}
        secondary={{ label: "I'm an engineer", href: "#join" }}
      />

      {/* ── Two doors ───────────────────────────────────────────────── */}
      <RevealSection>
        <section className="pb-[var(--section-y)]">
          <div className="shell grid gap-4 md:grid-cols-2">
            <Link href="#hire" className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 transition-colors hover:border-[var(--brand)]/50">
              <IconBriefcase size={24} className="text-[var(--brand)]" />
              <h2 className="mt-4 font-display text-2xl text-[var(--ink)]">I need engineers</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-muted)]">
                Add capacity to your product team, for weeks or months.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--brand)]">
                Tell us the role <IconArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
            <Link href="#join" className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 transition-colors hover:border-[var(--brand)]/50">
              <IconCode size={24} className="text-[var(--brand)]" />
              <h2 className="mt-4 font-display text-2xl text-[var(--ink)]">I&apos;m an engineer</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-muted)]">
                Get matched to paid client projects that fit your skills.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--brand)]">
                Apply to join <IconArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </section>
      </RevealSection>

      {/* ── Why hire through us ─────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <section className="py-[var(--section-y)] bg-[var(--surface)] border-y border-[var(--border)]">
          <div className="shell">
            <p className="eyebrow mb-4">For businesses</p>
            <h2 className="h-section max-w-2xl">Why hire through us, not a job board.</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {WHY_HIRE.map((w, i) => (
                <div key={w.title}>
                  <span className="font-mono text-[12px] text-[var(--ink-faint)]">0{i + 1}</span>
                  <h3 className="mt-2 font-display text-xl text-[var(--ink)]">{w.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-muted)]">{w.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-12 mb-4 text-[12px] font-bold uppercase tracking-[0.14em] text-[var(--ink-faint)]">Roles we place</p>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ROLES.map((r) => (
                <li key={r.title} className="rounded-xl border border-[var(--border)] bg-[var(--page)] px-4 py-3.5">
                  <p className="text-[15px] font-semibold text-[var(--ink)]">{r.title}</p>
                  <p className="mt-0.5 font-mono text-[12px] text-[var(--ink-muted)]">{r.stack}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </RevealSection>

      {/* ── Hire form ───────────────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <EnquirySection
          id="hire"
          eyebrow="Hire engineers"
          title="Tell us who you need."
          lead="Four questions. We'll come back with whether we can help, rough rates, and how soon someone could start."
          steps={[
            "We reply within a working day, usually with questions.",
            "We suggest engineers who fit, with their background and rate.",
            "You meet them. Nobody starts until you're happy.",
          ]}
          form={{
            department: "talent-hire",
            subject: "Hiring enquiry",
            submitLabel: "Send my hiring request",
            successTitle: "Request received.",
            successBody: "We'll reply within a working day about fit, rates and timing.",
            whatsappText: "Hi TechBuddy! I'd like to hire engineers through you.",
            fields: [
              { kind: "choice", name: "roles", label: "Which roles?", multi: true, required: true, options: ROLES.map((r) => r.title) },
              { kind: "choice", name: "length", label: "For how long?", required: true, options: ["Under 1 month", "1–3 months", "3–6 months", "Ongoing"] },
              { kind: "choice", name: "start", label: "When should they start?", options: ["As soon as possible", "Within a month", "Just exploring"] },
              { kind: "textarea", name: "details", label: "What will they work on?", rows: 3, placeholder: "Your product, your stack, and how big your team is now" },
            ],
          }}
        />
      </RevealSection>

      {/* ── Join form ───────────────────────────────────────────────── */}
      <RevealSection delay={0.05}>
        <EnquirySection
          id="join"
          tinted
          eyebrow="For engineers"
          title="Join the project network."
          lead="We match engineers to paid client work when there's a fit. No CV needed: show us what you've built."
          steps={[
            "We review every application and reply either way.",
            "If there's a fit, a short practical task related to real work.",
            "A call to talk through how you like to work, then you're in the pool for matching projects.",
          ]}
          form={{
            department: "talent-join",
            subject: "Talent network application",
            submitLabel: "Send my application",
            successTitle: "Application received.",
            successBody: "We review every application and will reply either way.",
            fields: [
              { kind: "choice", name: "role", label: "Your main role", required: true, options: ROLES.map((r) => r.title) },
              { kind: "choice", name: "experience", label: "Years of professional experience", required: true, options: ["Under 2", "2–4", "5–8", "9+"] },
              { kind: "url", name: "portfolio", label: "GitHub, portfolio or LinkedIn", placeholder: "https://", required: true },
              { kind: "choice", name: "availability", label: "Availability", options: ["Full-time", "Part-time", "Evenings & weekends"] },
              { kind: "textarea", name: "proud", label: "Something you built that you're proud of", rows: 3 },
            ],
          }}
        />
      </RevealSection>

      <CtaBand
        palette="violet"
        motif="stack"
        artLabel="Vetted engineers"
        title="Need an engineer this month?"
        line="Tell us the role. We reply within a working day."
        primary={{ label: "Tell us who you need", href: "#hire" }}
        secondary={{ whatsapp: "Hi TechBuddy! I'd like to hire an engineer." }}
      />

      {/* ── Free career tools ───────────────────────────────────────── */}
      <section className="py-[var(--section-y)]">
        <div className="shell">
          <p className="eyebrow mb-4">Free for job-seekers</p>
          <h2 className="h-section max-w-2xl">Tools for your job search.</h2>
          <p className="lead mt-3 max-w-2xl">Free, no watermarks.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {CAREER_TOOLS.map((t) => (
              <Link
                key={t.slug}
                href={`/tools/${t.slug}`}
                className="wash flex items-center gap-4 p-4"
                style={{ ["--tint" as string]: PALETTE_TINT[t.art.palette] }}
              >
                <GeoArt motif={t.art.motif} palette={t.art.palette} label={t.art.label} className="art-frame h-16 w-24 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold text-[var(--ink)]">{t.name}</span>
                  <span className="mt-0.5 block text-[13.5px] text-[var(--ink-muted)]">{t.lead}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
