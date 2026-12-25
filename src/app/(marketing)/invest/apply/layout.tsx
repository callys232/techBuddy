import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply to co-build with TechBuddy",
  description: "Apply for an equity build, revenue share or advisory partnership with TechBuddy.",
  alternates: { canonical: "/invest/apply" },
};

export default function InvestApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
