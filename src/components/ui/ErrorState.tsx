import { AlertTriangle, RotateCw } from "lucide-react";

/**
 * Inline error block with a retry affordance. Use when a react-query
 * call fails and we want the operator to retry without a full page reload.
 *
 * The `onRetry` callback is typically a wrapper around `query.refetch()` — when not
 * provided, the retry button is omitted.
 */
interface Props {
  title?: string;
  detail?: string;
  onRetry?: () => void;
}

export default function ErrorState({
  title = "Couldn't load this section",
  detail,
  onRetry,
}: Props) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-rose-200 bg-rose-50/60 p-4 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-100"
    >
      <AlertTriangle size={18} className="mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden />
      <div className="flex-1 space-y-2">
        <p className="font-medium">{title}</p>
        {detail && <p className="text-xs text-rose-800 dark:text-rose-200">{detail}</p>}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-white/80 px-2.5 py-1 text-xs font-medium text-rose-900 hover:bg-white dark:border-rose-700 dark:bg-rose-900/40 dark:text-rose-100 dark:hover:bg-rose-900/70"
          >
            <RotateCw size={12} aria-hidden />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
