import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
