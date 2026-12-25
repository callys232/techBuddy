"use client";

import { useState } from "react";
import { TabGroup } from "@/components/ui/TabGroup";
import { AppCard } from "@/components/ui/AppCard";
import { PORTFOLIO_TABS, ALL_PROJECTS } from "@/mock/portfolio";

export function PortfolioContent() {
  const [activeTab, setActiveTab] = useState("all");

  const filtered =
    activeTab === "all"
      ? ALL_PROJECTS
      : ALL_PROJECTS.filter((p) => p.category === activeTab);

  return (
    <>
      <TabGroup tabs={PORTFOLIO_TABS} activeTab={activeTab} onChange={setActiveTab} />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => (
          <div key={project.name}>
            <AppCard {...project} />
          </div>
        ))}
      </div>
    </>
  );
}
