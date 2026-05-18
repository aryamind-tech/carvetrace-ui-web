import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { get, post } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import HashDisplay from "@/components/ui/HashDisplay";
import { Link } from "react-router-dom";
import { useCanPerform } from "@/contexts/AuthContext";
import type {
  ChainStatusDto,
  EventSummaryDto,
  PageResultDto,
  AnchorDto,
  IntegrityResultDto,
  OutboxIntegrityStatsDto,
  PublisherStatusDto,
} from "@/api/types";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const canRunReconcile = useCanPerform("run_reconcile");
  const canGenerateReport = useCanPerform("generate_report");
  const canVerify = useCanPerform("verify_file");
  const canRunIntegrity = useCanPerform("run_integrity_check");
  const queryClient = useQueryClient();
  const status = useQuery({
    queryKey: ["chain", "status"],
    queryFn: () => get<ChainStatusDto>("/chain/status"),
  });
  const events = useQuery({
    queryKey: ["events", "recent"],
    queryFn: () => get<PageResultDto<EventSummaryDto>>("/events", { limit: 10 }),
  });
  // ANCHOR_SIMPLIFICATION : fetch the full anchor list so we can surface the latest
  // OpenTimestamps (Bitcoin) anchor specifically — the dashboard tile is about
  // long-term forensic permanence, not the per-report RFC 3161 timestamps.
  const anchors = useQuery({
    queryKey: ["anchors", "list"],
    queryFn: () => get<AnchorDto[]>("/anchors"),
    retry: false,
  });
  const latestBitcoinAnchor = Array.isArray(anchors.data)
    ? anchors.data.find((a) => a.tsaProvider.startsWith("OpenTimestamps:"))
    : undefined;
  const integrity = useQuery({
    queryKey: ["integrity", "status"],
    queryFn: () => get<IntegrityResultDto>("/integrity/status"),
    retry: false,
  });
  const outboxIntegrity = useQuery({
    queryKey: ["outbox", "integrity"],
    queryFn: () => get<OutboxIntegrityStatsDto>("/outbox/integrity"),
    retry: false,
  });
  const publisherStatus = useQuery({
    queryKey: ["anchors", "publisher-status"],
    queryFn: () => get<PublisherStatusDto[]>("/anchors/publisher-status"),
    retry: false,
  });
  const runIntegrity = useMutation({
    mutationFn: () => post<IntegrityResultDto>("/integrity/check"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["integrity"] }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="System health + last evidence emitted. Drill into AI compliance for per-Article status."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card title="Chain head" variant="elevated">
          {status.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
          {status.error && <p className="text-rose-600 text-sm">Server unreachable.</p>}
          {status.data && (
            <dl className="space-y-2 text-sm">
              <Row label="Latest event">
                <HashDisplay value={status.data.currentHead} truncate={16} />
              </Row>
              {status.data.lastEventHlc > 0 && (
                <Row label="Emitted">
                  {new Date(status.data.lastEventHlc).toISOString()}
                </Row>
              )}
              <Row label="Action">
                <Link
                  to={`/events/${status.data.currentHead}`}
                  className="text-xs text-accent hover:underline"
                >
                  Open event detail →
                </Link>
              </Row>
            </dl>
          )}
          {/*
            CARVETRACE.UI.PROD_GRADE_ESSENTIAL Phase 8 — producer / shard / sequence /
            size moved to Settings → System info (pure tech, no compliance value).
          */}
        </Card>

        <Card title="Latest Bitcoin anchor" variant="elevated">
          {anchors.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
          {!anchors.isLoading && !latestBitcoinAnchor && (
            <p className="text-sm text-slate-500">
              No Bitcoin anchors yet. The OTS scheduler submits the chain head every hour ;
              first confirmation lands ~1–6h after the first submission.
            </p>
          )}
          {latestBitcoinAnchor && (
            <dl className="space-y-2 text-sm">
              <Row label="Age">{formatAge(latestBitcoinAnchor.ageSeconds)}</Row>
              <Row label="Bitcoin block">
                {latestBitcoinAnchor.btcBlockHeight > 0
                  ? `#${latestBitcoinAnchor.btcBlockHeight}`
                  : "pending confirmation"}
              </Row>
              <Row label="Anchored head">
                <HashDisplay value={latestBitcoinAnchor.chainHeadAtAnchor} />
              </Row>
              <Row label="Action">
                <Link to="/anchoring" className="text-xs text-accent hover:underline">
                  Open Timestamping page →
                </Link>
              </Row>
            </dl>
          )}
        </Card>

        <Card title="Chain integrity" variant="elevated">
          {integrity.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
          {integrity.isError && (
            <p className="text-sm text-slate-500">No integrity result available yet.</p>
          )}
          {integrity.data && (
            <dl className="space-y-2 text-sm">
              <Row label="Status">
                <IntegrityBadge status={integrity.data.status} />
              </Row>
              <Row label="Last check">
                {integrity.data.lastCheckedAt
                  ? formatDistanceToNow(new Date(integrity.data.lastCheckedAt), {
                      addSuffix: true,
                    })
                  : "—"}
              </Row>
              <Row label="Events checked">{integrity.data.eventsChecked}</Row>
              {integrity.data.status === "FAIL" && (
                <p className="rounded border border-rose-200 bg-rose-50 p-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
                  Divergence at seq={integrity.data.firstDivergenceSeq}. Contact your security team.
                </p>
              )}
            </dl>
          )}
          {canRunIntegrity && (
            <button
              type="button"
              onClick={() => runIntegrity.mutate()}
              disabled={runIntegrity.isPending}
              className="btn-ghost mt-3 w-full"
            >
              {runIntegrity.isPending ? "Running…" : "Run check now"}
            </button>
          )}
        </Card>

        {outboxIntegrity.data && outboxIntegrity.data.total > 0 && (
          <Card title="Outbox integrity">
            <dl className="space-y-2 text-sm">
              <Row label="Total rows">{outboxIntegrity.data.total}</Row>
              <Row label="Published">
                {outboxIntegrity.data.countsByStatus.PUBLISHED ?? 0}
              </Row>
              <Row label="Pending">
                {outboxIntegrity.data.countsByStatus.PENDING ?? 0}
              </Row>
              <Row label="Failed">
                {outboxIntegrity.data.countsByStatus.FAILED ?? 0}
              </Row>
              <Row label="Tampered">
                <span
                  className={
                    (outboxIntegrity.data.countsByStatus.TAMPERED ?? 0) > 0
                      ? "text-rose-600 font-semibold"
                      : ""
                  }
                >
                  {outboxIntegrity.data.countsByStatus.TAMPERED ?? 0}
                </span>
              </Row>
              {(outboxIntegrity.data.countsByStatus.TAMPERED ?? 0) > 0 && (
                <p className="rounded border border-rose-200 bg-rose-50 p-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
                  {outboxIntegrity.data.countsByStatus.TAMPERED} tampered rows
                  detected. Investigate immediately.
                </p>
              )}
            </dl>
          </Card>
        )}

        {publisherStatus.data && publisherStatus.data.length > 0 && (
          <Card title="External anchor publishers">
            <ul className="space-y-2 text-sm">
              {publisherStatus.data.map((p) => {
                const ok = p.successTotal > 0 && (p.failureTotal === 0 || (p.lastSuccessAt !== null && (p.lastFailureAt === null || new Date(p.lastSuccessAt) > new Date(p.lastFailureAt))));
                const cls = ok
                  ? "bg-emerald-100 text-emerald-700"
                  : p.failureTotal > 0 || p.timeoutTotal > 0
                  ? "bg-rose-100 text-rose-700"
                  : "bg-slate-100 text-slate-700";
                return (
                  <li
                    key={p.publisherId}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="font-mono text-xs">{p.publisherId}</span>
                    <span className={`rounded px-2 py-0.5 text-xs ${cls}`}>
                      {p.successTotal}↑ / {p.failureTotal + p.timeoutTotal}↓
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        <Card title="Quick actions">
          <div className="flex flex-col gap-2">
            <Link to="/ai-compliance" className="btn-primary">
              Open AI compliance hub
            </Link>
            {canGenerateReport && (
              <Link to="/reports" className="btn-ghost">
                Generate Annex IV supplement
              </Link>
            )}
            {canRunReconcile && (
              <Link to="/reconcile" className="btn-ghost">
                Run reconcile
              </Link>
            )}
            {canVerify && (
              <Link to="/verify" className="btn-ghost">
                Verify a file
              </Link>
            )}
          </div>
        </Card>
      </div>

      <Card title="Recent events" action={<Link to="/events" className="text-xs text-accent hover:underline">View all</Link>}>
        {events.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
        {events.data && events.data.items.length === 0 && (
          <p className="text-slate-500 text-sm">No events yet. Producer hasn't written anything.</p>
        )}
        {events.data && events.data.items.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="pb-2 font-medium">Seq</th>
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium">When</th>
                <th className="pb-2 font-medium">Hash</th>
              </tr>
            </thead>
            <tbody>
              {events.data.items.map((e) => (
                <tr key={e.hash} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-2">
                    <Link to={`/events/${e.hash}`} className="text-accent hover:underline">
                      {e.seq}
                    </Link>
                  </td>
                  <td className="py-2">{e.eventType ?? "—"}</td>
                  <td className="py-2 text-slate-500">
                    {formatDistanceToNow(new Date(e.hlc), { addSuffix: true })}
                  </td>
                  <td className="py-2">
                    <HashDisplay value={e.hash} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="font-mono text-xs">{children}</dd>
    </div>
  );
}

function IntegrityBadge({ status }: { status: IntegrityResultDto["status"] }) {
  const cls = (() => {
    switch (status) {
      case "PASS":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-100";
      case "FAIL":
        return "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-100";
      case "ERROR":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-100";
      default:
        return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
    }
  })();
  return <span className={`rounded px-2 py-0.5 text-xs ${cls}`}>{status}</span>;
}

function formatAge(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s ago`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m ago`;
  if (seconds < 86_400) return `${Math.round(seconds / 3600)}h ago`;
  return `${Math.round(seconds / 86_400)}d ago`;
}
