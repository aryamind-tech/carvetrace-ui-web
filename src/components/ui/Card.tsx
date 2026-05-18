import clsx from "clsx";
import type { ReactNode } from "react";

interface Props {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /**
   * CARVETRACE.UI.PREMIUM_POLISH Phase 3 — depth variant.
   *  - `default` : standard card (most common)
   *  - `interactive` : clickable card (hover lift + shadow grow)
   *  - `elevated` : stronger visual hierarchy (status cards)
   */
  variant?: "default" | "interactive" | "elevated";
  onClick?: () => void;
}

export default function Card({
  title,
  action,
  children,
  className,
  variant = "default",
  onClick,
}: Props) {
  const base =
    variant === "elevated"
      ? "card-elevated"
      : variant === "interactive"
      ? "card-interactive"
      : "card";
  return (
    <section
      className={clsx(base, className)}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {(title || action) && (
        <header className="flex items-center justify-between border-b border-border-subtle px-5 py-3">
          <h3 className="font-display text-sm font-semibold tracking-tight text-text-primary">
            {title}
          </h3>
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
