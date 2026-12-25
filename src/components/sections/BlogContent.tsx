"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { TabGroup } from "@/components/ui/TabGroup";
import { BlogCard } from "@/components/ui/BlogCard";
import { BLOG_TABS, ALL_POSTS } from "@/mock/blog";
import { serverError } from "@/lib/validate";

/** Reads ?category= from the URL. Wrap in <Suspense> with <BlogList /> as
 *  the fallback, so the server HTML still lists every post. */
export function BlogContent() {
  const searchParams = useSearchParams();
  const requestedCategory = searchParams.get("category");
  const initialTab = BLOG_TABS.some((t) => t.id === requestedCategory) ? requestedCategory! : "all";
  return <BlogList initialTab={initialTab} />;
}

export function BlogList({ initialTab = "all" }: { initialTab?: string }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [subEmail, setSubEmail] = useState("");
  const [subStatus, setSubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subErr, setSubErr] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail) return;
    setSubStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subEmail }),
      });
      if (!res.ok) { setSubErr(await serverError(res, "Couldn't sign you up. Try again in a few minutes.")); setSubStatus("error"); return; }
      setSubStatus("success");
      setSubEmail("");
    } catch {
      setSubErr("You seem to be offline. Check your connection and try again.");
      setSubStatus("error");
    }
  };

  const filtered =
    activeTab === "all"
      ? ALL_POSTS
      : ALL_POSTS.filter(
          (p) => p.category.toLowerCase().replace(/\s+/g, "-") === activeTab
        );

  // The first article in the list leads, full width; the rest follow.
  const [lead, ...rest] = filtered;

  return (
    <div className="flex flex-col lg:flex-row gap-10">
      <div className="flex-1">
        <TabGroup tabs={BLOG_TABS} activeTab={activeTab} onChange={setActiveTab} />
        {lead && (
          <div className="mt-8">
            <BlogCard {...lead} featured />
          </div>
        )}
        <div className="mt-4 sm:mt-6 grid gap-3 sm:gap-6 sm:grid-cols-2">
          {rest.map((post) => (
            <BlogCard key={post.slug} {...post} />
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="mt-10 text-[15px] text-[var(--ink-muted)]">No articles in this category yet.</p>
        )}
      </div>

      <aside className="w-full lg:w-72 lg:sticky lg:top-28 self-start">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h3 className="font-display text-xl text-[var(--ink)] mb-2">Get new articles by email</h3>
          <p className="text-[14px] text-[var(--ink-muted)] leading-relaxed mb-4">
            New guides when we publish them. No spam, unsubscribe any time.
          </p>
          {subStatus === "success" ? (
            <p className="text-sm font-semibold text-[var(--brand)]">You&apos;re subscribed!</p>
          ) : (
            <form onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--page)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none"
              />
              {subStatus === "error" && (
                <p role="alert" className="mt-2 text-[13px] text-[var(--bad)]">{subErr}</p>
              )}
              <button
                type="submit"
                disabled={subStatus === "loading"}
                className="btn-primary mt-3 h-12 w-full text-sm disabled:opacity-50"
              >
                {subStatus === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
