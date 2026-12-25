export interface NavLink {
  label: string;
  href: string;
}

export interface FooterLinkGroup {
  [groupTitle: string]: NavLink[];
}

export interface SocialLink {
  iconName: "x" | "linkedin" | "github" | "instagram";
  href: string;
  label: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: "What we build", href: "/services" },
  { label: "Pricing",       href: "/pricing" },
  { label: "Our work",      href: "/portfolio" },
  { label: "Free tools",    href: "/tools" },
  { label: "About",         href: "/about" },
];

export const FOOTER_LINKS: FooterLinkGroup = {
  "What we build": [
    { label: "Websites & web apps",  href: "/services/web-development" },
    { label: "Mobile apps",          href: "/services/mobile-apps" },
    { label: "Payments & fintech",   href: "/services/fintech-payments" },
    { label: "WhatsApp automation",  href: "/services/whatsapp-api" },
    { label: "AI & automation",      href: "/services/ai-integration" },
    { label: "Tech audit & rescue",  href: "/services/tech-audit" },
    { label: "Maintenance plans",    href: "/services/maintenance" },
  ],
  "Free tools": [
    { label: "Cost estimator",       href: "/tools/cost-estimator" },
    { label: "MVP scope generator",  href: "/tools/mvp-scope" },
    { label: "Payment fees calculator", href: "/tools/fintech-fees-calculator" },
    { label: "Website audit",        href: "/tools/free-audit" },
    { label: "Repo health scan",     href: "/tools/repo-health-scan" },
    { label: "All tools",            href: "/tools" },
  ],
  Company: [
    { label: "About",       href: "/about" },
    { label: "Our work",    href: "/portfolio" },
    { label: "Pricing",     href: "/pricing" },
    { label: "Blog",        href: "/blog" },
    { label: "Tech news",   href: "/news" },
    { label: "Templates",   href: "/templates" },
    { label: "Invest",      href: "/invest" },
    { label: "Join our talent network", href: "/talent" },
    { label: "Contact",     href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy",   href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "NDPR Compliance",  href: "/ndpr" },
    { label: "Cookie Policy",    href: "/cookies" },
  ],
};

/** Empty until the real TechBuddy accounts are confirmed — the old list
 *  pointed at @techagencyafrica handles nobody had verified. Add entries
 *  here and the footer shows them automatically. */
export const SOCIAL_LINKS: SocialLink[] = [];
