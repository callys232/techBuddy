import { STACK_RECOMMENDATIONS } from "@/mock/tools";

export interface StackQuestion {
  id: string;
  q: string;
  options: { id: string; label: string; hint?: string }[];
}

export const STACK_QUESTIONS: StackQuestion[] = [
  {
    id: "product",
    q: "What are you building?",
    options: [
      { id: "webapp",    label: "Web application",   hint: "SaaS, portal, internal tool" },
      { id: "mobile",    label: "Mobile app",         hint: "iOS + Android" },
      { id: "ecommerce", label: "E-commerce store",  hint: "Catalog, cart, checkout" },
      { id: "api",       label: "API / Backend only", hint: "Microservice or data platform" },
    ],
  },
  {
    id: "scale",
    q: "Expected users in year 1?",
    options: [
      { id: "small",  label: "< 1,000",        hint: "MVP / internal" },
      { id: "medium", label: "1,000 – 50,000",  hint: "Growth-stage" },
      { id: "large",  label: "50,000+",         hint: "Scale from day 1" },
    ],
  },
  {
    id: "payments",
    q: "Do you need payment processing?",
    options: [
      { id: "nigeria", label: "Yes — Nigerian payments", hint: "Paystack / Flutterwave" },
      { id: "global",  label: "Yes — International",     hint: "Stripe + Paystack" },
      { id: "none",    label: "No payments needed" },
    ],
  },
  {
    id: "offline",
    q: "Do users need offline access?",
    options: [
      { id: "yes", label: "Yes — offline-first", hint: "Field ops, low-bandwidth areas" },
      { id: "no",  label: "No — always online" },
    ],
  },
];

export function pickStack(answers: Record<string, string>) {
  if (answers.product === "mobile")
    return STACK_RECOMMENDATIONS.find((s) => s.id === "react-native")!;
  if (answers.scale === "large" || answers.product === "api")
    return STACK_RECOMMENDATIONS.find((s) => s.id === "nextjs-node")!;
  if (answers.payments === "global" || answers.product === "ecommerce")
    return STACK_RECOMMENDATIONS.find((s) => s.id === "nextjs-django")!;
  return STACK_RECOMMENDATIONS.find((s) => s.id === "nextjs-supabase")!;
}

