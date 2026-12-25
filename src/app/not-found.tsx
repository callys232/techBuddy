import Link from "next/link";

const POPULAR_TOOLS = [
  { href: "/tools/paye-calculator", label: "PAYE tax calculator" },
  { href: "/tools/cost-estimator", label: "App cost estimator" },
  { href: "/tools/fintech-fees-calculator", label: "Payment fees calculator" },
  { href: "/tools", label: "All free tools" },
];

const PAGES = [
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Our work" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Guides" },
  { href: "/quote", label: "Get a quote" },
];

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--page)] flex flex-col items-center justify-center px-[var(--container-px)] text-center">
      <p className="font-mono text-[var(--brand)] text-xs uppercase tracking-[0.3em] mb-6">
        404 — Page Not Found
      </p>

      <div className="relative mb-8 select-none" aria-hidden>
        <span className="font-display text-[12rem] font-extrabold leading-none text-[var(--ink)]/[0.04] select-none">
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
            {/* stickman */}
            <circle cx="60" cy="28" r="12" stroke="#38BDF8" strokeWidth="2.5" fill="none" />
            <line x1="60" y1="40" x2="60" y2="78" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            {/* arms up (surprised) */}
            <line x1="60" y1="52" x2="34" y2="40" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="60" y1="52" x2="86" y2="40" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            {/* legs */}
            <line x1="60" y1="78" x2="42" y2="100" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="60" y1="78" x2="78" y2="100" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            {/* question mark above head */}
            <text x="60" y="18" textAnchor="middle" fill="#38BDF8" fontSize="14" fontWeight="bold" fontFamily="monospace">?</text>
          </svg>
        </div>
      </div>

      <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[var(--ink)] mb-4">
        Lost in the Build
      </h1>
      <p className="text-[var(--ink-faint)] max-w-sm mb-10 leading-relaxed">
        Our stickman jumped past this one. The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>

      <div className="flex flex-wrap gap-4 justify-center">
        <Link
          href="/"
          className="btn-primary h-12 px-8"
        >
          Back to Home
        </Link>
        <Link
          href="/contact"
          className="btn-ghost h-12 px-8"
        >
          Contact Us
        </Link>
      </div>

      <nav aria-label="Popular pages" className="mt-14 w-full max-w-xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-faint)] mb-3">Popular free tools</p>
        <div className="grid gap-2 sm:grid-cols-2 text-left">
          {POPULAR_TOOLS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="card-interactive flex min-h-12 items-center justify-between px-4 text-sm font-medium text-[var(--ink)]"
            >
              {label}
              <span aria-hidden="true" className="text-[var(--brand)]">→</span>
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-[var(--ink-muted)]">
          {PAGES.map(({ href, label }) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:text-[var(--brand)] transition-colors">
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
