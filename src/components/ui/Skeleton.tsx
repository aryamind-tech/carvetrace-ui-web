import clsx from "clsx";

/**
 * Shimmering placeholder block. Use during react-query first-load to show shape (and a hint of
 * activity) instead of a frozen ellipsis or a blank card. Width / height come from the caller
 * via the className prop — keeps the component dumb.
 */
interface Props {
  className?: string;
  /** Accessibility hint announced by screen readers. Defaults to "Loading…". */
  label?: string;
}

export default function Skeleton({ className, label = "Loading…" }: Props) {
  return (
    <div
      role="status"
      aria-label={label}
      className={clsx(
        "animate-pulse rounded bg-slate-200/70 dark:bg-slate-700/50",
        className,
      )}
    />
  );
}
