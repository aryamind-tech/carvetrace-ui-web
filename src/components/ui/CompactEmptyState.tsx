import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  Icon: LucideIcon;
  /** Headline. Keep short — fits on one line at typical card widths. */
  title: string;
  /** Sub-line. Keep ≤ 1-2 lines ; this component is for *inline-in-card*
   *  empty states, not full-page ones. */
  body?: ReactNode;
  /** Optional `text-icon-*` class — neutral by default to match the
   *  "use color sparingly in empty states" rule from the work order. */
  iconClass?: string;
  className?: string;
}

/**
 * CARVETRACE.UI.COLOR_DENSITY_TYPOGRAPHY — compact inline empty state.
 *
 * ~40-60 px tall horizontal layout meant to live *inside* a Card whose
 * primary content is sparse. Use this when the data set is expected to
 * fill up over time (anchors, jobs, audits) — the empty state is a
 * one-line hint, not a full-page event. For genuinely first-run flows
 * (e.g. a freshly-installed deployment with no events at all) use the
 * vertical {@link EmptyState} instead.
 */
export default function CompactEmptyState({
  Icon,
  title,
  body,
  iconClass = "text-ink-tertiary",
  className,
}: Props) {
  return (
    <div
      className={
        "flex items-start gap-3 rounded-md border border-edge-subtle/60 bg-surface-sunken/40 px-3 py-3 " +
        (className ?? "")
      }
    >
      <Icon
        size={18}
        strokeWidth={1.5}
        className={`mt-0.5 shrink-0 ${iconClass} opacity-80`}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="text-body-sm font-medium text-ink-primary">{title}</p>
        {body && <p className="mt-0.5 text-caption text-ink-tertiary">{body}</p>}
      </div>
    </div>
  );
}
