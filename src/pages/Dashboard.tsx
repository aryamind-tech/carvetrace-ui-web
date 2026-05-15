import { useQuery } from "@tanstack/react-query";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import { Link } from "react-router-dom";
import { useCanPerform } from "@/contexts/AuthContext";
import type {
  ChainStatusDto,
  EventSummaryDto,
  PageResultDto,
  AnchorDto,
} from "@/api/types";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const canRunReconcile = useCanPerform("run_reconcile");
  const canGenerateReport = useCanPerform("generate_report");
  const canVerify = useCanPerform("verify_file");
  const status = useQuery({
    queryKey: ["chain", "status"],
    queryFn: () => get<ChainStatusDto>("/chain/status"),
  });
  const events = useQuery({
    queryKey: ["events", "recent"],
    queryFn: () => get<PageResultDto<EventSummaryDto>>("/events", { limit: 10 }),
  });
  const anchor = useQuery({
    queryKey: ["anchors", "latest"],
    queryFn: () => get<AnchorDto>("/anchors/latest"),
    retry: false,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card title="Chain head">
          {status.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
          {status.error && <p className="text-rose-600 text-sm">Server unreachable.</p>}
          {status.data && (
            <dl className="space-y-2 text-sm">
              <Row label="Producer">{status.data.producerId}</Row>
              <Row label="Shard">{status.data.shardId}</Row>
              <Row label="Sequence">{status.data.currentSeq}</Row>
              <Row label="Head">
                <HashDisplay value={status.data.currentHead} />
              </Row>
              <Row label="Size">
                {(status.data.chainSizeBytes / 1024).toFixed(1)} KiB
              </Row>
            </dl>
          )}
        </Card>

        <Card title="Latest anchor">
          {anchor.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
          {anchor.isError && (
            <p className="text-sm text-slate-500">
              No anchors yet. The TSA scheduler runs hourly when enabled.
            </p>
          )}
          {anchor.data && (
            <dl className="space-y-2 text-sm">
              <Row label="Provider">{anchor.data.tsaProvider}</Row>
              <Row label="Age">{formatAge(anchor.data.ageSeconds)}</Row>
              <Row label="Status">{anchor.data.status}</Row>
              <Row label="Anchored head">
                <HashDisplay value={anchor.data.chainHeadAtAnchor} />
              </Row>
            </dl>
          )}
        </Card>

        <Card title="Quick actions">
          <div className="flex flex-col gap-2">
            {canRunReconcile && (
              <Link to="/reconcile" className="btn-primary">
                Run reconcile
              </Link>
            )}
            {canGenerateReport && (
              <Link to="/reports" className="btn-ghost">
                Generate report
              </Link>
            )}
            {canVerify && (
              <Link to="/verify" className="btn-ghost">
                Verify a file
              </Link>
            )}
            {!canRunReconcile && !canGenerateReport && !canVerify && (
              <p className="text-xs text-slate-500">
                Your role doesn't permit any generation actions. Browse events on the left.
              </p>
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

function formatAge(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s ago`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m ago`;
  if (seconds < 86_400) return `${Math.round(seconds / 3600)}h ago`;
  return `${Math.round(seconds / 86_400)}d ago`;
}
