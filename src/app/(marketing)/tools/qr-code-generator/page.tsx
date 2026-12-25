import type { Metadata } from "next";
import { QrCodeGenerator } from "@/components/sections/QrCodeGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Free QR Code Generator — Links, WiFi, WhatsApp & vCards",
  description:
    "Generate a QR code for a link, WiFi network, WhatsApp chat, email, phone number or contact card. Customise the colour and download as PNG or SVG — free, instant, no sign-up.",
  keywords: [
    "free qr code generator", "qr code maker",
    "wifi qr code generator", "whatsapp qr code",
    "vcard qr code generator",
  ],
  openGraph: {
    title: "Free QR Code Generator — Links, WiFi & vCards | TechBuddy",
    description: "Custom-colour QR codes for links, WiFi, WhatsApp, and contact cards. Instant PNG/SVG download.",
  },
};

export const metadata: Metadata = toolMetadata("qr-code-generator", BASE);

export default function QrCodeGeneratorPage() {
  return (
    <ToolShell slug="qr-code-generator">
      <QrCodeGenerator />
    </ToolShell>
  );
}
