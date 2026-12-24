import type { Metadata } from "next";
import { FintechFeesCalculator } from "@/components/sections/FintechFeesCalculator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Fintech Fees Calculator — Paystack vs Flutterwave",
  description:
    "Compare Paystack and Flutterwave transaction fees side by side at your real transaction volume — local and international cards. Free, instant.",
  keywords: [
    "paystack fees calculator", "flutterwave fees calculator",
    "paystack vs flutterwave", "payment gateway fees nigeria",
  ],
  openGraph: {
    title: "Paystack vs Flutterwave Fees Calculator | TechBuddy",
    description: "See the real per-transaction and monthly cost difference at your actual volume. Free, instant.",
  },
};

export const metadata: Metadata = toolMetadata("fintech-fees-calculator", BASE);

export default function FintechFeesCalculatorPage() {
  return (
    <ToolShell slug="fintech-fees-calculator">
      <FintechFeesCalculator />
    </ToolShell>
  );
}
