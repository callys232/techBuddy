import Link from "next/link";
import Image from "next/image";
import { GeneratedCover, hasRealImage } from "./GeneratedCover";

interface BlogCardProps {
  image: string;
  category: string;
  title: string;
  author: { name: string; avatar: string };
  readTime: number;
  slug: string;
  /** Large card used for the lead article. */
  featured?: boolean;
}

/** Phones: a compact row (thumbnail + title) so several posts fit per screen.
 *  Larger screens, or `featured`: a full card with a 16:9 cover. */
export function BlogCard({ image, category, title, author, readTime, slug, featured }: BlogCardProps) {
  const cover = hasRealImage(image) ? (
    <Image src={image} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
  ) : (
    <GeneratedCover title={title} className="transition-transform duration-500 group-hover:scale-105" />
  );

  return (
    <Link
      href={`/blog/${slug}`}
      className={[
        "group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--brand)]/50",
        featured ? "flex flex-col" : "flex flex-row items-stretch sm:flex-col",
      ].join(" ")}
    >
      <div
        className={[
          "relative shrink-0 overflow-hidden",
          featured ? "aspect-video w-full" : "w-28 min-h-28 sm:w-full sm:min-h-0 sm:aspect-video",
        ].join(" ")}
      >
        {cover}
      </div>

      <div className={`flex flex-1 min-w-0 flex-col ${featured ? "p-5 sm:p-6" : "p-4"}`}>
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--brand)]">
          {category}
        </span>
        <h3
          className={[
            "mt-1.5 font-display text-[var(--ink)] leading-snug",
            featured ? "text-[1.35rem] sm:text-2xl" : "text-[16px] line-clamp-3 sm:line-clamp-2",
          ].join(" ")}
        >
          {title}
        </h3>
        <p className="mt-auto pt-3 text-[13px] text-[var(--ink-faint)]">
          <span className="text-[var(--ink-muted)]">{author.name}</span> · {readTime} min read
        </p>
      </div>
    </Link>
  );
}
