import type { Metadata } from "next";
import { WhatsappBotBuilder } from "@/components/sections/WhatsappBotBuilder";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "WhatsApp Bot & Game Builder — Auto-Reply Menus, Quizzes and Prize Games",
  description:
    "Design a WhatsApp auto-reply menu or a customer game (lucky dice, quiz, word of the day, prize wheel) and play it in a live WhatsApp preview. We deploy it on the WhatsApp Business API.",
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
