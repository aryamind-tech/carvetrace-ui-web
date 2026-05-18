import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bitcoin, FileSignature, ShieldCheck } from "lucide-react";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import type { AnchorDto } from "@/api/types";
import { formatDistanceToNow } from "date-fns";

/**
 * ANCHOR_SIMPLIFICATION — Timestamping page.
 *
 * Two non-overlapping mechanisms with one section each :
 *
 *   1. Bitcoin Anchoring (continuous, hourly, automatic).
 *   2. Report Timestamping (on-demand, automatic on every CanonicalReport).
 *
 * The page presents only what each mechanism produces — no manual triggers,
 * no scheduler-tuning surface. Both mechanisms are deliberately automatic ;
 * the operator's control points are configuration files + CLI flags, not UI
 * buttons.
 */
export default function Anchoring() {
  const list = useQuery({
    queryKey: ["anchors", "list"],
    queryFn: () => get<AnchorDto[]>("/anchors"),
    refetchInterval: 10_000,
  });

  const anchors = list.data ?? [];
  const otsAnchors = anchors.filter((a) => a.tsaProvider.startsWith("OpenTimestamps:"));
  const rfc3161Anchors = anchors.filter((a) => !a.tsaProvider.startsWith("OpenTimestamps:"));
  const latestOts = otsAnchors[0];
  const latestBtcConfirmed = otsAnchors.find((a) => a.btcBlockHeight > 0);
  const pendingBtc = otsAnchors.filter((a) => a.btcBlockHeight === 0).length;
  const coverageFrom = otsAnchors.length > 0 ? Math.min(...otsAnchors.map((a) => a.anchorTimeHlc)) : null;
  const coverageTo = otsAnchors.length > 0 ? Math.max(...otsAnchors.map((a) => a.anchorTimeHlc)) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timestamping"
        subtitle="Bitcoin anchoring runs continuously in the background. Every report you generate is automatically timestamped by an RFC 3161 TSA."
      />

      {/* ----- Section 1 — Bitcoin Anchoring (Continuous) ----- */}
      <Card title="Bitcoin Anchoring (continuous)" variant="elevated">
        <div className="flex items-start gap-3 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-sunken">
            <Bitcoin size={20} className="text-ink-tertiary" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-ink-primary">
              Anchoring to Bitcoin every hour via OpenTimestamps.
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Purpose : long-term forensic permanence + counter-measure against
              infrastructure compromise. The Bitcoin chain is verifiable by anyone — even
              if every CarveTrace artefact is later destroyed.
            </p>
          </div>
        </div>

        {list.isLoading && (
          <p className="text-sm text-ink-tertiary">Loading anchor history…</p>
        )}

        {!list.isLoading && otsAnchors.length === 0 && (
          <EmptyState
            Icon={Bitcoin}
            title="No Bitcoin anchors yet"
            description={
              <>
                The hourly OTS scheduler submits the current chain head to the
                OpenTimestamps calendars on each tick. First confirmation lands
                ~1–6 hours after the first anchor submission.
              </>
            }
          />
        )}

        {otsAnchors.length > 0 && (
          <dl className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
            <KeyValue label="Last anchor submitted">
              {latestOts
                ? `${formatDistanceToNow(new Date(latestOts.anchorTimeHlc), { addSuffix: true })} — covered chain head ${shortHash(latestOts.chainHeadAtAnchor)}`
                : "—"}
            </KeyValue>
            <KeyValue label="Last Bitcoin confirmation">
              {latestBtcConfirmed ? (
                <span>
                  Block{" "}
                  <a
                    href={`https://blockstream.info/block/${latestBtcConfirmed.btcBlockHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    #{latestBtcConfirmed.btcBlockHeight}
                  </a>{" "}
                  at {new Date(latestBtcConfirmed.btcBlockTimeUnix * 1000).toISOString()}
                </span>
              ) : (
                <span className="text-ink-tertiary">
                  awaiting first confirmation (~1–6h after first anchor)
                </span>
              )}
            </KeyValue>
            <KeyValue label="Pending Bitcoin confirmation">
              <span className={pendingBtc > 0 ? "text-amber-700 dark:text-amber-300" : ""}>
                {pendingBtc}
              </span>
            </KeyValue>
            <KeyValue label="Coverage">
              {coverageFrom && coverageTo
                ? `${new Date(coverageFrom).toISOString()} → ${new Date(coverageTo).toISOString()}`
                : "—"}
            </KeyValue>
          </dl>
        )}

        {otsAnchors.length > 0 && (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-ink-secondary hover:text-ink-primary">
              Show all OTS anchors ({otsAnchors.length})
            </summary>
            <table className="mt-2 w-full">
              <thead className="text-left text-xs uppercase tracking-wider-uppercase text-ink-tertiary">
                <tr>
                  <th className="pb-2 font-medium">When</th>
                  <th className="pb-2 font-medium">Anchored head</th>
                  <th className="pb-2 font-medium">Bitcoin</th>
                </tr>
              </thead>
              <tbody>
                {otsAnchors.slice(0, 100).map((a) => (
                  <tr
                    key={a.anchorTimeHlc + a.chainHeadAtAnchor}
                    className="border-t border-edge-subtle"
                  >
                    <td className="py-2 text-ink-secondary">
                      {new Date(a.anchorTimeHlc).toLocaleString()}
                    </td>
                    <td className="py-2">
                      <HashDisplay value={a.chainHeadAtAnchor} />
                    </td>
                    <td className="py-2">
                      {a.btcBlockHeight > 0 ? (
                        <span className="font-mono text-xs">
                          #{a.btcBlockHeight} ·{" "}
                          {new Date(a.btcBlockTimeUnix * 1000).toISOString().slice(0, 10)}
                        </span>
                      ) : (
                        <span className="text-xs text-amber-700 dark:text-amber-300">
                          pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </Card>

      {/* ----- Section 2 — Report Timestamping (On-Demand) ----- */}
      <Card title="Report Timestamping (on report generation)" variant="elevated">
        <div className="flex items-start gap-3 pb-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-sunken">
            <FileSignature size={20} className="text-ink-tertiary" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-sm text-ink-primary">
              Every CanonicalReport you generate is automatically timestamped by an
              RFC 3161 Time-Stamping Authority (eIDAS-qualified when configured with an
              eIDAS-listed TSP).
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Purpose : immediate, legally-recognized timestamp on each report exiting the
              system. Failure aborts the report — production reports MUST carry a TSA
              timestamp (the <code className="code-chip">--allow-no-tsa</code> escape hatch
              is documented as dev/test-only).
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <KeyValue label="Default providers">
            <span className="font-mono text-xs">
              DigiCert + Sectigo (failover)
            </span>
          </KeyValue>
          <KeyValue label="Per-report override">
            <code className="code-chip">--tsa-provider-url &lt;url&gt;[,&lt;url&gt;...]</code>
          </KeyValue>
        </dl>

        <div className="mt-4 rounded-md border border-edge-subtle bg-surface-sunken p-3 text-xs text-ink-secondary">
          <ShieldCheck size={14} className="-mt-0.5 mr-1 inline-block text-ink-tertiary" />
          The two mechanisms are complementary. Bitcoin anchoring is permanent but takes
          hours to confirm. TSA timestamps are immediate but depend on a third-party
          provider remaining reachable. Together you get both immediate legal proof and
          long-term forensic permanence.
        </div>

        {rfc3161Anchors.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-ink-primary">
              Recent RFC 3161 anchors embedded in reports
            </p>
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase tracking-wider-uppercase text-ink-tertiary">
                <tr>
                  <th className="pb-2 font-medium">When</th>
                  <th className="pb-2 font-medium">Provider</th>
                  <th className="pb-2 font-medium">Anchored head</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {rfc3161Anchors.slice(0, 50).map((a) => (
                  <tr
                    key={a.anchorTimeHlc + a.chainHeadAtAnchor}
                    className="border-t border-edge-subtle"
                  >
                    <td className="py-2 text-ink-secondary">
                      {new Date(a.anchorTimeHlc).toLocaleString()}
                    </td>
                    <td className="py-2 font-mono text-xs">{a.tsaProvider}</td>
                    <td className="py-2">
                      <HashDisplay value={a.chainHeadAtAnchor} />
                    </td>
                    <td className="py-2">
                      <StatusBadge
                        status={a.status === "VALID" ? "verified" : "pending"}
                        label={a.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-ink-tertiary">
              See the{" "}
              <Link to="/reports" className="text-accent hover:underline">
                Reports page
              </Link>{" "}
              for the full list of generated reports and their embedded timestamps.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

function KeyValue({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="font-mono text-[11px] font-semibold uppercase tracking-wider-uppercase text-ink-tertiary">
        {label}
      </dt>
      <dd className="text-ink-primary">{children}</dd>
    </div>
  );
}

function shortHash(hex: string): string {
  if (hex.length <= 16) return hex;
  return hex.slice(0, 8) + "…" + hex.slice(-8);
}
