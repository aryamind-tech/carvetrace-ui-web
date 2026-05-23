import { Link } from "react-router-dom";
import HashDisplay from "@/components/ui/HashDisplay";
import type { DashboardCryptoStateDto } from "@/api/types";
import { formatDistanceToNow } from "date-fns";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — compact footer panel composing
 * chain head + latest TSA anchor + last integrity check.
 *
 * Replaces three separate cards on the v0.3 dashboard ; the dashboard's hero row
 * already surfaces the high-signal "Chain Integrity" tile, so this panel exists
 * for the operator who wants the raw crypto state without leaving the dashboard.
 */
interface Props {
  data: DashboardCryptoStateDto | undefined;
  loading?: boolean;
}

export default function CryptoStateCompactPanel({ data, loading }: Props) {
  if (loading) {
    return <div className="h-24 animate-pulse rounded bg-surface-muted" />;
  }
  if (!data) {
    return <p className="text-sm text-slate-500">Crypto state unavailable.</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3" data-testid="crypto-state-compact">
      <Cell title="Chain head">
        {data.chainHead && data.chainHead.eventCount > 0 ? (
          <>
            <p className="text-xs text-slate-500">{data.chainHead.eventCount} events</p>
            <HashDisplay value={data.chainHead.lastHash} truncate={16} />
            {data.chainHead.lastHlc > 0 && (
              <p className="mt-1 text-xs text-slate-500">
                {formatDistanceToNow(new Date(data.chainHead.lastHlc), { addSuffix: true })}
              </p>
            )}
          </>
        ) : (
          <p className="text-xs text-slate-500">Chain is empty.</p>
        )}
      </Cell>

      <Cell
        title="Latest TSA anchor"
        action={
          <Link to="/anchoring" className="text-xs text-accent hover:underline">
            Open →
          </Link>
        }
      >
        {data.latestAnchor ? (
          <>
            {data.latestAnchor.btcBlockHeight > 0 ? (
              <p className="text-xs">Bitcoin block #{data.latestAnchor.btcBlockHeight}</p>
            ) : (
              <p className="text-xs text-slate-500">{data.latestAnchor.tsaProvider}</p>
            )}
            <p className="mt-1 text-xs text-slate-500">
              {formatAge(data.latestAnchor.ageSeconds)}
            </p>
          </>
        ) : (
          <>
            <p className="text-xs text-slate-500">No anchors yet.</p>
            <p className="mt-1 text-xs text-slate-400">
              TSA may be disabled or no report generated.
            </p>
          </>
        )}
      </Cell>

      <Cell title="Chain integrity">
        {data.integrity ? (
          <>
            <p>
              <IntegrityBadge status={data.integrity.status} />
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {data.integrity.eventsChecked} events checked
            </p>
          </>
        ) : (
          <p className="text-xs text-slate-500">Not run yet.</p>
        )}
      </Cell>
    </div>
  );
}

function Cell({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-edge-subtle bg-surface-muted p-3">
      <header className="flex items-center justify-between">
        <h4 className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {title}
        </h4>
        {action}
      </header>
      <div className="mt-2">{children}</div>
    </section>
  );
}

function IntegrityBadge({ status }: { status: string }) {
  const cls =
    status === "PASS"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-100"
      : status === "FAIL"
        ? "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-100"
        : "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-100";
  return <span className={`rounded px-2 py-0.5 text-xs ${cls}`}>{status}</span>;
}

function formatAge(seconds: number): string {
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m ago`;
  if (seconds < 86_400) return `${Math.round(seconds / 3600)}h ago`;
  return `${Math.round(seconds / 86_400)}d ago`;
}
