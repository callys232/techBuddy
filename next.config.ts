import type { NextConfig } from "next";

/* Baseline security headers. The CSP limits only framing, <base> and
 * plugins: it doesn't restrict scripts, so analytics, payments and the
 * Sanity studio keep working. */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  // Enable React strict mode for better dev warnings
  reactStrictMode: true,
  // Turbopack config (Next.js 16 default bundler)
  turbopack: {},
  async redirects() {
    return [
      // Retired tool — send old links to the tools hub.
      { source: "/tools/sport-predictor", destination: "/tools", permanent: true },
    ];
  },
};

export default nextConfig;
