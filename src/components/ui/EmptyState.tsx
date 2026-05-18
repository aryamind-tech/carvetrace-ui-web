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
 * CARVETRACE.UI.PREMIUM_POLISH Phase 6 — premium empty state.
 *
 * Used wherever a list / card has nothing to render yet. Pairs a
 * subtle iconography hint with a 2-line message and an optional CTA.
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
        "flex flex-col items-center gap-3 px-6 py-10 text-center " +
        (className ?? "")
      }
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-sunken">
        <Icon size={28} className="text-ink-tertiary" strokeWidth={1.5} />
      </div>
      <div className="space-y-1">
        <p className="font-display text-sm font-semibold text-ink-primary">
          {title}
        </p>
        {description && (
          <p className="max-w-sm text-sm text-ink-secondary">{description}</p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
