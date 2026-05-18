import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import VerdictBadge from "@/components/ui/VerdictBadge";
import type { ReconcileJobDto } from "@/api/types";

export default function ReconcileResult() {
  const { jobId } = useParams<{ jobId: string }>();
  const job = useQuery({
    queryKey: ["reconcile", jobId],
    queryFn: () => get<ReconcileJobDto>(`/reconcile/${jobId}`),
    enabled: !!jobId,
    refetchInterval: (q) => {
      const data = q.state.data as ReconcileJobDto | undefined;
      if (!data) return 1000;
      return data.status === "COMPLETED" || data.status === "FAILED" ? false : 1000;
    },
  });

  if (job.isLoading) return <p className="text-sm text-slate-500">Waiting for job…</p>;
  if (job.isError) return <p className="text-sm text-rose-600">Job not found.</p>;
  const j = job.data!;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-title-page font-bold">Reconcile result</h1>
          <p className="font-mono text-xs text-slate-500">{j.jobId}</p>
        </div>
        <VerdictBadge verdict={j.result?.verdict ?? j.status} size="lg" />
      </div>

      <Card title="Progress">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span>{j.status}</span>
            <span className="text-slate-500">{j.progressPercent ?? 0}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${j.progressPercent ?? 0}%` }}
            />
          </div>
          {j.message && <p className="text-xs text-slate-500">{j.message}</p>}
        </div>
      </Card>

      {j.result && (
        <>
          <Card title="Statistics">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Stat label="CTP records" value={j.result.ctpRecordsCount} />
              <Stat label="Source records" value={j.result.sourceRecordsCount} />
              <Stat label="Matched" value={j.result.matchedCount} />
              <Stat label="Anomalies" value={j.result.anomaliesCount} />
            </dl>
          </Card>

          {j.result.article12Coverage &&
            Object.keys(j.result.article12Coverage).length > 0 && (
              <Card title="Article 12 coverage">
                <ul className="space-y-1 text-sm">
                  {Object.entries(j.result.article12Coverage).map(([k, v]) => (
                    <li key={k} className="flex justify-between">
                      <span>§{k}</span>
                      <VerdictBadge verdict={v === "PASS" ? "VERIFIED" : "FAILED"} />
                    </li>
                  ))}
                </ul>
              </Card>
            )}

          {j.result.anomalies.length > 0 && (
            <Card title="Anomalies">
              <ul className="space-y-2 text-sm">
                {j.result.anomalies.map((a: import("@/api/types").ReconcileResultDto["anomalies"][number], i: number) => (
                  <li
                    key={i}
                    className="rounded-md border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-900/20"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{a.type}</span>
                      <span className="font-mono text-xs">{a.txId}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                      {a.description}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <dt className="text-eyebrow uppercase text-ink-tertiary">{label}</dt>
      <dd className="text-title-section font-semibold text-ink-primary">{value}</dd>
    </div>
  );
}
