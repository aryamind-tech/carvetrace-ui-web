import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { get, post } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import VerdictBadge from "@/components/ui/VerdictBadge";
import type { AnchorDto } from "@/api/types";
import { formatDistanceToNow } from "date-fns";
import { useCanPerform } from "@/contexts/AuthContext";

interface AnchorJobDto {
  jobId: string;
  status: string;
  message: string;
  result: AnchorDto | null;
}

export default function Anchoring() {
  const canTriggerManual = useCanPerform("trigger_manual_anchor");
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<number | null>(null);

  const list = useQuery({
    queryKey: ["anchors", "list"],
    queryFn: () => get<AnchorDto[]>("/anchors"),
    refetchInterval: 10_000,
  });
  const latest = useQuery({
    queryKey: ["anchors", "latest"],
    queryFn: () => get<AnchorDto>("/anchors/latest"),
    retry: false,
  });
  const manual = useMutation({
    mutationFn: () => post<AnchorJobDto>("/anchors/manual"),
    onSettled: () => qc.invalidateQueries({ queryKey: ["anchors"] }),
  });

  const total = list.data?.length ?? 0;
  const last24h = (list.data ?? []).filter(
    (a) => Date.now() - a.anchorTimeHlc < 24 * 3600 * 1000,
  );
  const successRate24h =
    last24h.length === 0
      ? null
      : Math.round(
          (last24h.filter((a) => a.status !== "EXPIRED").length / last24h.length) * 100,
        );
  const lastAgeSec = latest.data?.ageSeconds ?? null;
  const ageColor =
    lastAgeSec == null
      ? "text-slate-500"
      : lastAgeSec < 3600
      ? "text-emerald-600"
      : lastAgeSec < 21600
      ? "text-amber-600"
      : "text-rose-600";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">TSA anchoring</h1>
        {canTriggerManual && (
          <button className="btn-primary" onClick={() => manual.mutate()} disabled={manual.isPending}>
            {manual.isPending ? "Anchoring…" : "Anchor now"}
          </button>
        )}
      </div>

      {manual.data && (
        <div
          className={
            manual.data.status === "DEFERRED" || manual.data.status === "FAILED"
              ? "rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-300"
              : "rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-300"
          }
        >
          <strong>{manual.data.status}.</strong> {manual.data.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card title="Total anchors">
          <p className="text-3xl font-semibold">{total}</p>
        </Card>
        <Card title="Last anchor">
          <p className="text-sm text-slate-500">
            {latest.data ? formatDistanceToNow(new Date(latest.data.anchorTimeHlc), { addSuffix: true }) : "—"}
          </p>
        </Card>
        <Card title="Success rate (24h)">
          <p className="text-3xl font-semibold">
            {successRate24h == null ? "—" : `${successRate24h}%`}
          </p>
        </Card>
        <Card title="Time since last">
          <p className={`text-3xl font-semibold ${ageColor}`}>
            {lastAgeSec == null
              ? "—"
              : lastAgeSec < 60
              ? `${Math.round(lastAgeSec)}s`
              : lastAgeSec < 3600
              ? `${Math.round(lastAgeSec / 60)}m`
              : lastAgeSec < 86400
              ? `${Math.round(lastAgeSec / 3600)}h`
              : `${Math.round(lastAgeSec / 86400)}d`}
          </p>
        </Card>
      </div>

      <Card title="Recent anchors (last 50)">
        {list.isLoading && <p className="text-sm text-slate-500">Loading…</p>}
        {list.data && list.data.length === 0 && (
          <p className="text-sm text-slate-500">
            No anchors yet. Configure the TSA scheduler in the producer JVM (via{" "}
            <code className="font-mono">carvetrace-sdk-spring-boot-starter</code>) to start anchoring.
          </p>
        )}
        {list.data && list.data.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="pb-2 font-medium">When</th>
                <th className="pb-2 font-medium">Provider</th>
                <th className="pb-2 font-medium">Anchored head</th>
                <th className="pb-2 font-medium">Age</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.data.slice(0, 50).map((a, i) => (
                <ExpandableRow
                  key={a.anchorTimeHlc}
                  anchor={a}
                  expanded={expanded === i}
                  onToggle={() => setExpanded(expanded === i ? null : i)}
                />
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

function ExpandableRow({
  anchor,
  expanded,
  onToggle,
}: {
  anchor: AnchorDto;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className="cursor-pointer border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/30"
        onClick={onToggle}
      >
        <td className="py-2 text-slate-500">{new Date(anchor.anchorTimeHlc).toLocaleString()}</td>
        <td className="py-2">
          {anchor.tsaProvider.startsWith("OpenTimestamps:") ? (
            <span title={anchor.tsaProvider}>
              OpenTimestamps
              {anchor.btcBlockHeight > 0 ? (
                <span className="ml-2 inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                  BTC #{anchor.btcBlockHeight}
                </span>
              ) : (
                <span className="ml-2 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                  pending
                </span>
              )}
            </span>
          ) : (
            anchor.tsaProvider
          )}
        </td>
        <td className="py-2"><HashDisplay value={anchor.chainHeadAtAnchor} /></td>
        <td className="py-2 text-slate-500">{Math.round(anchor.ageSeconds / 60)}m</td>
        <td className="py-2"><VerdictBadge verdict={anchor.status === "VALID" ? "VERIFIED" : anchor.status} /></td>
      </tr>
      {expanded && (
        <tr className="border-t border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
          <td colSpan={5} className="px-4 py-3 text-xs">
            <dl className="space-y-1">
              <Row label="Anchor time (HLC ms)">{anchor.anchorTimeHlc}</Row>
              <Row label="Full anchored head"><code className="font-mono">{anchor.chainHeadAtAnchor}</code></Row>
              <Row label="TSA provider">{anchor.tsaProvider}</Row>
              <Row label="Status">{anchor.status}</Row>
              <Row label="Verification">
                {anchor.status === "VALID"
                  ? "OK"
                  : anchor.status === "EXPIRED"
                  ? "TSA cert expired"
                  : "Not verified at scrape time"}
              </Row>
              {/* v0.3 CARVETRACE.OTS.COMPLETE_ROUNDTRIP — Bitcoin block reference for
                  OpenTimestamps anchors. Comes from the signed TsaAnchor proto fields
                  5-9 ; never computed UI-side. */}
              {anchor.tsaProvider.startsWith("OpenTimestamps:") &&
                anchor.btcBlockHeight > 0 && (
                  <>
                    <Row label="Bitcoin block">
                      <a
                        href={`https://blockstream.info/block/${anchor.btcBlockHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent hover:underline"
                      >
                        #{anchor.btcBlockHeight}
                      </a>
                    </Row>
                    <Row label="Block hash">
                      <code className="break-all font-mono">{anchor.btcBlockHash}</code>
                    </Row>
                    <Row label="Block mined (UTC)">
                      {new Date(anchor.btcBlockTimeUnix * 1000).toISOString()}
                    </Row>
                    <Row label="OTS upgrade status">{anchor.otsUpgradeStatus}</Row>
                  </>
                )}
              {anchor.tsaProvider.startsWith("OpenTimestamps:") &&
                anchor.btcBlockHeight === 0 && (
                  <Row label="Bitcoin block">
                    <span
                      className="text-amber-700 dark:text-amber-300"
                      title="OpenTimestamps calendars batch digests into a single Merkle tree and commit the root to Bitcoin every ~1-6 hours. Once the block is mined, the proof can be upgraded via `carvetrace tsa-upgrade-ots` or auto-discovered on the next `carvetrace verify` call."
                    >
                      Pending confirmation (~1-6h)
                    </span>
                  </Row>
                )}
            </dl>
          </td>
        </tr>
      )}
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
