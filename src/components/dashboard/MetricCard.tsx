import { Link } from "react-router-dom";
import clsx from "clsx";
import Skeleton from "@/components/ui/Skeleton";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — hero metric tile.
 *
 * Big number + label + optional sub-label and drill-down link. Used in the
 * dashboard's top-row "AI Decisions / Oversight / Integrity" trio.
 *
 * Loading / error / empty states are encoded on the props rather than via internal
 * useQuery so the same component can drive any metric source — keeps the widget
 * decoupled from React Query orchestration.
 */
interface Props {
  label: string;
  value: string | number;
  subLabel?: string;
  drillTo?: string;
  drillLabel?: string;
  /** Tinted accent for the value — used to flag "needs attention" status. */
  tone?: "neutral" | "ok" | "warn" | "danger";
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
}

export default function MetricCard({
  label,
  value,
  subLabel,
  drillTo,
  drillLabel,
  tone = "neutral",
  loading,
  error,
  empty,
}: Props) {
  const valueCls = clsx(
    "font-display text-3xl font-semibold tabular-nums",
    tone === "ok" && "text-emerald-600 dark:text-emerald-400",
    tone === "warn" && "text-amber-600 dark:text-amber-400",
    tone === "danger" && "text-rose-600 dark:text-rose-400",
    tone === "neutral" && "text-ink-primary",
  );
  return (
    <section className="card-elevated flex flex-col gap-2 p-6">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      {loading ? (
        <Skeleton className="h-9 w-24" label={`Loading ${label}`} />
      ) : error ? (
        <p className="text-sm text-rose-600">Server unreachable.</p>
      ) : empty ? (
        <p className="text-sm text-slate-500">No data yet.</p>
      ) : (
        <p className={valueCls}>{value}</p>
      )}
      {subLabel && !loading && !error && !empty && (
        <p className="text-xs text-slate-500">{subLabel}</p>
      )}
      {drillTo && (
        <Link
          to={drillTo}
          className="mt-auto text-xs text-accent hover:underline"
        >
          {drillLabel ?? "View details"} →
        </Link>
      )}
    </section>
  );
}
