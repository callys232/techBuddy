import type { Metadata } from "next";
import { VatReceiptMaker } from "@/components/sections/VatReceiptMaker";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "VAT Calculator & Receipt Maker \u2014 Add or Remove 7.5% VAT",
  description:
    "Add or take out Nigeria's 7.5% VAT in one step, and make a clean receipt you can print or save as PDF. Free, no sign-up.",
  keywords: ["vat calculator nigeria", "7.5% vat calculator", "receipt maker", "free receipt generator nigeria", "remove vat from price"],
  openGraph: {
    title: "VAT Calculator & Receipt Maker | TechBuddy",
    description: "Add or remove 7.5% VAT and make a printable receipt.",
  },
};

export const metadata: Metadata = toolMetadata("vat-receipt-maker", BASE);

export default function VatReceiptMakerPage() {
  return (
    <ToolShell slug="vat-receipt-maker">
      <VatReceiptMaker />
    </ToolShell>
  );
}
