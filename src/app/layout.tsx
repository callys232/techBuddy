import type { Metadata, Viewport } from "next";
import { MicroInteractions } from "@/components/ui/MicroInteractions";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { PostHogProvider } from "@/components/providers/PostHogProvider";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";
import "./globals.css";

/* ── Fonts — self-hosted at build time by next/font, no runtime request ── */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05070B" },
    { media: "(prefers-color-scheme: light)", color: "#05070B" },
  ],
};

/* ── Root Metadata ──────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title: {
    default: "TechBuddy — Software that makes running your business easier",
    template: "%s | TechBuddy",
  },
  description:
    "Websites, apps, payment systems and automations for founders and growing businesses. Fixed price before we start, a working demo every week, and you own the code.",
  keywords: [
    "software development company Nigeria",
    "hire app developer",
    "mobile app development",
    "fintech developer",
    "tech startup MVP",
    "NDPR compliant software",
    "web development Nigeria",
    "React Next.js development",
  ],
  authors: [{ name: "TechBuddy", url: "https://techbuddy.ng" }],
  creator: "TechBuddy",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "TechBuddy",
    title: "TechBuddy — Software that makes running your business easier",
    description:
      "Tell us what's slowing your business down. We'll build the software that fixes it.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TechBuddy — Software that makes running your business easier",
    description:
      "Websites, apps, payments and automation — fixed price, weekly demos, you own the code.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://techbuddy.ng";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "TechBuddy",
  url: SITE_URL,
  logo: `${SITE_URL}/logo-mark.png`,
  description:
    "Lagos-based software studio building websites, apps, payment systems and automations for founders and growing businesses.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@techbuddy.ng",
    availableLanguage: ["en"],
  },
};

/* Dark is the brand default and is rendered on the server (class="dark" on
   <html>). Light only applies on an explicit saved choice; this runs before
   paint so there's no flash. */
const THEME_INIT_SCRIPT = `
(function () {
  try {
    if (localStorage.getItem("theme") === "light") document.documentElement.classList.remove("dark");
  } catch (e) {}
})();
`;

/* ── Root Layout ────────────────────────────────────────────────────────────── */

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <PostHogProvider>
          <ThemeProvider>
            <CurrencyProvider>{children}</CurrencyProvider>
            <MicroInteractions />
          </ThemeProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
