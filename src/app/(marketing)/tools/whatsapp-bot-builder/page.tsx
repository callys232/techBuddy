import type { Metadata } from "next";
import { WhatsappBotBuilder } from "@/components/sections/WhatsappBotBuilder";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "WhatsApp Bot Flow Builder — Design Your Auto-Reply Menu Free",
  description:
    "Design your WhatsApp auto-reply flow — welcome message, menu options and replies — with a live chat preview. Send it to our team to deploy on WhatsApp Business API.",
  keywords: [
    "whatsapp bot builder", "whatsapp auto reply",
    "whatsapp business api", "whatsapp chatbot flow",
  ],
  openGraph: {
    title: "WhatsApp Bot Flow Builder — Design It Free | TechBuddy",
    description: "Build your auto-reply menu with a live chat preview. We deploy it on WhatsApp Business API.",
  },
};

export const metadata: Metadata = toolMetadata("whatsapp-bot-builder", BASE);

export default function WhatsappBotBuilderPage() {
  return (
    <ToolShell slug="whatsapp-bot-builder" wide>
      <WhatsappBotBuilder />
    </ToolShell>
  );
}
