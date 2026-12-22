import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TechBuddy — Pain-to-Solution Software & Free Tools",
    short_name: "TechBuddy",
    description:
      "Turn manual work, missed WhatsApp leads, and payment bottlenecks into dependable web, mobile, and automated systems — plus 19 free self-serve tools.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B1528",
    theme_color: "#1E3A8A",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}

