import type { Metadata } from "next";
import { WhatsappLinkGenerator } from "@/components/sections/WhatsappLinkGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "WhatsApp Link & QR Code Generator \u2014 Free wa.me Link Maker",
  description:
    "Make a click-to-chat WhatsApp link with a ready-typed message, plus a QR code to print for your shop. Free, works for Nigerian and international numbers.",
  keywords: ["whatsapp link generator", "wa.me link", "whatsapp qr code", "click to chat link", "whatsapp business link"],
  openGraph: {
    title: "WhatsApp Link & QR Code Generator | TechBuddy",
    description: "A click-to-chat link and printable QR code for your WhatsApp number.",
  },
};

export const metadata: Metadata = toolMetadata("whatsapp-link-generator", BASE);

export default function WhatsappLinkGeneratorPage() {
  return (
    <ToolShell slug="whatsapp-link-generator">
      <WhatsappLinkGenerator />
    </ToolShell>
  );
}
