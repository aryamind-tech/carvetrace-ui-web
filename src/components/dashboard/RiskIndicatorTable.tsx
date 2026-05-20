import { Link } from "react-router-dom";
import type { DashboardRiskIndicatorsDto } from "@/api/types";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — risk indicators table.
 *
 * Each row : indicator type / count / up-to-5 sample event hashes (clickable →
 * /events/{hash}). Empty state surfaces explicitly so the dashboard doesn't render
 * an empty card with no message.
 */
interface Props {
  data: DashboardRiskIndicatorsDto | undefined;
  loading?: boolean;
}

const INDICATOR_LABELS: Record<string, string> = {
  decisions_without_oversight: "Decisions without oversight",
  anomaly_flagged: "Anomalies flagged",
  policy_violation: "Policy violations",
};

export default function RiskIndicatorTable({ data, loading }: Props) {
  if (loading) {
    return <div className="h-32 animate-pulse rounded bg-surface-muted" />;
  }
  if (!data || data.indicators.length === 0) {
    return (
      <p className="py-4 text-sm text-slate-500">
        No risk indicators in this window. Decisions appear well-paired with oversight events.
      </p>
    );
  }
  return (
    <table className="w-full text-sm" data-testid="risk-indicator-table">
      <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
        <tr>
          <th className="pb-2 font-medium">Indicator</th>
          <th className="pb-2 font-medium">Count</th>
          <th className="pb-2 font-medium">Sample events</th>
        </tr>
      </thead>
      <tbody>
        {data.indicators.map((ri) => (
          <tr key={ri.type} className="border-t border-slate-100 dark:border-slate-800">
            <td className="py-2 font-medium">
              {INDICATOR_LABELS[ri.type] ?? ri.type}
            </td>
            <td className="py-2 tabular-nums">{ri.count}</td>
            <td className="py-2">
              <ul className="flex flex-wrap gap-1">
                {ri.sampleEventHashes.map((h) => (
                  <li key={h}>
                    <Link
                      to={`/events/${h}`}
                      className="rounded bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-accent hover:underline"
                    >
                      {h.slice(0, 8)}…
                    </Link>
                  </li>
                ))}
              </ul>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
