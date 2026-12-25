import type { Metadata } from "next";
import { InvoiceGenerator } from "@/components/sections/InvoiceGenerator";
import { ToolShell } from "@/components/tools/ToolShell";
import { toolMetadata } from "@/lib/toolMetadata";

const BASE: Metadata = {
  title: "Free Invoice Generator — Professional PDF Invoices in Minutes",
  description:
    "Create a professional invoice with line items, tax, and multi-currency support. Download as a branded PDF — free, no sign-up required.",
  keywords: [
    "free invoice generator", "invoice maker online",
    "PDF invoice generator", "Nigerian VAT invoice",
    "small business invoice template",
  ],
  openGraph: {
    title: "Free Invoice Generator — Branded PDF in Minutes | TechBuddy",
    description: "Line items, tax, multi-currency. Download a professional PDF invoice — free, no sign-up.",
  },
};

export const metadata: Metadata = toolMetadata("invoice-generator", BASE);

export default function InvoiceGeneratorPage() {
  return (
    <ToolShell slug="invoice-generator" wide>
      <InvoiceGenerator />
    </ToolShell>
  );
}
