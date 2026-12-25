import { IconShare2 } from "@tabler/icons-react";

/** Shown above a result opened from someone else's share link. */
export function SharedBanner({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2.5 text-[14px] text-[var(--ink-muted)]">
        <IconShare2 size={17} className="mt-0.5 shrink-0 text-[var(--brand)]" />
        You&apos;re viewing a result someone shared. The answers are theirs.
      </p>
      <button type="button" onClick={onStart} className="btn-primary h-11 shrink-0 px-5 text-[13px]">
        Get your own result
      </button>
    </div>
  );
}
