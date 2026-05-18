import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  Icon: LucideIcon;
  title: string;
  /** Sub-message — guidance on what to do next. */
  description?: ReactNode;
  /** Optional action — primary CTA. */
  action?: ReactNode;
  className?: string;
}

/**
 * CARVETRACE.UI.COLOR_DENSITY_TYPOGRAPHY — full-page empty state.
 *
 * Used at the "this whole section has no data" level. Pair a subtle
 * iconography hint with a 2-line message and an optional CTA. Total
 * vertical footprint ~120-150 px ; for *inline-in-card* sparse data
 * use {@link ./CompactEmptyState.tsx} instead (~40-60 px).
 *
 * Empty-state icons stay deliberately understated (ink-tertiary, 60 %
 * opacity, 18 px in a 32 px circle) — loud colored empty states read
 * as "alarm", not "we're ready for your data".
 */
export default function EmptyState({
  Icon,
  title,
  description,
  action,
  className,
}: Props) {
  return (
    <div
      className={
        "flex flex-col items-center gap-2 px-6 py-6 text-center " +
        (className ?? "")
      }
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-sunken">
        <Icon size={18} className="text-ink-tertiary opacity-70" strokeWidth={1.5} />
      </div>
      <div className="space-y-0.5">
        <p className="text-title-card font-semibold text-ink-primary">{title}</p>
        {description && (
          <p className="max-w-sm text-body-sm text-ink-secondary">{description}</p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
