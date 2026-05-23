import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bitcoin, FileSignature, ShieldCheck } from "lucide-react";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import PageHeader from "@/components/ui/PageHeader";
import StatusBadge from "@/components/ui/StatusBadge";
import CompactEmptyState from "@/components/ui/CompactEmptyState";
import type { AnchorDto } from "@/api/types";
import type { SettingsDto } from "@/pages/Settings";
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
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => get<SettingsDto>("/settings"),
    staleTime: 60_000,
  });
  const tsaDefaults = settings.data?.cliReportTsaDefaults ?? [];
  const tsaDefaultsLabel =
    tsaDefaults.length > 0
      ? tsaDefaults.map((p) => p.name).join(" + ")
      : "DigiCert + Sectigo";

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
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50">
            <Bitcoin size={20} className="text-icon-bitcoin" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-body font-semibold text-ink-primary">
              Anchoring to Bitcoin every hour via OpenTimestamps.
            </p>
            <p className="mt-0.5 text-body-sm text-ink-secondary">
              Long-term forensic permanence + counter-measure against infrastructure
              compromise.
            </p>
          </div>
        </div>

        {list.isLoading && (
          <p className="text-body-sm text-ink-tertiary">Loading anchor history…</p>
        )}

        {!list.isLoading && otsAnchors.length === 0 && (
          <CompactEmptyState
            Icon={Bitcoin}
            iconClass="text-icon-bitcoin"
            title="No Bitcoin anchors yet"
            body="Hourly scheduler will submit the current chain head on its next tick. First confirmation lands ~1–6 h afterwards."
          />
        )}

        {otsAnchors.length > 0 && (
          <div className="grid grid-cols-2 gap-3 rounded-md bg-surface-sunken/60 p-3 md:grid-cols-4">
            <Stat
              label="Last anchor"
              value={
                latestOts
                  ? formatDistanceToNow(new Date(latestOts.anchorTimeHlc), { addSuffix: true })
                  : "—"
              }
              hint={latestOts ? shortHash(latestOts.chainHeadAtAnchor) : undefined}
            />
            <Stat
              label="Last BTC block"
              value={
                latestBtcConfirmed
                  ? `#${latestBtcConfirmed.btcBlockHeight}`
                  : "pending"
              }
              hint={
                latestBtcConfirmed
                  ? new Date(latestBtcConfirmed.btcBlockTimeUnix * 1000)
                      .toISOString()
                      .slice(0, 10)
                  : "~1–6 h after submission"
              }
              hintLink={
                latestBtcConfirmed
                  ? `https://blockstream.info/block/${latestBtcConfirmed.btcBlockHash}`
                  : undefined
              }
            />
            <Stat
              label="Pending BTC"
              value={String(pendingBtc)}
              tone={pendingBtc > 0 ? "warning" : undefined}
            />
            <Stat
              label="Coverage"
              value={
                coverageFrom && coverageTo
                  ? `${new Date(coverageFrom).toISOString().slice(0, 10)} → ${new Date(coverageTo).toISOString().slice(0, 10)}`
                  : "—"
              }
            />
          </div>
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
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-50">
            <FileSignature size={20} className="text-icon-crypto" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="text-body font-semibold text-ink-primary">
              Every CanonicalReport is timestamped by an RFC 3161 TSA at generation time.
            </p>
            <p className="mt-0.5 text-body-sm text-ink-secondary">
              Immediate legal proof (eIDAS-qualified when paired with an eIDAS-listed TSP).
              Failure aborts the report ; <code className="code-chip">--allow-no-tsa</code>
              {" "}is dev/test only.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-md bg-surface-sunken/60 p-3">
          <Stat
            label="Default providers"
            value={tsaDefaultsLabel}
            hint={tsaDefaults.length > 1 ? "failover" : undefined}
          />
          <Stat
            label="Per-report override"
            value="--tsa-provider-url"
            hint="<url>[,<url>...]"
          />
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-md border border-edge-subtle bg-surface-sunken px-3 py-2 text-caption text-ink-secondary">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-icon-success" />
          <span>
            The two mechanisms are complementary : Bitcoin anchoring is permanent but
            takes hours ; TSA is immediate but depends on a third-party endpoint.
          </span>
        </div>

        {!list.isLoading && rfc3161Anchors.length === 0 && (
          <CompactEmptyState
            Icon={FileSignature}
            iconClass="text-icon-crypto"
            title="No RFC 3161 anchors yet"
            body="No timestamped reports have landed on this chain. Two reasons are possible : TSA is disabled in this deployment (CARVETRACE_TIMESTAMPING_TSA_ENABLED=false), or no report has been generated yet — each new report embeds a fresh RFC 3161 timestamp on success."
          />
        )}

        {rfc3161Anchors.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-body-sm font-medium text-ink-primary">
              Recent RFC 3161 anchors embedded in reports
            </p>
            <table className="w-full text-body-sm">
              <thead className="text-left text-eyebrow uppercase text-ink-tertiary">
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
                    <td className="py-2 font-mono text-caption">{a.tsaProvider}</td>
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
            <p className="mt-3 text-caption text-ink-tertiary">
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

/**
 * Compact stat tile used in the two on-demand grids above. Eyebrow label,
 * monospaced value, optional hint underneath. Tone="warning" tints the
 * value amber when something needs attention (e.g. pending Bitcoin
 * confirmations > 0).
 */
function Stat({
  label,
  value,
  hint,
  hintLink,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  hintLink?: string;
  tone?: "warning";
}) {
  const valueClass =
    tone === "warning"
      ? "text-body font-semibold text-amber-700"
      : "text-body font-semibold text-ink-primary";
  return (
    <div className="space-y-0.5">
      <p className="text-eyebrow font-semibold uppercase text-ink-tertiary">{label}</p>
      <p className={valueClass}>{value}</p>
      {hint &&
        (hintLink ? (
          <a
            href={hintLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-caption text-accent hover:underline"
          >
            {hint}
          </a>
        ) : (
          <p className="text-caption text-ink-tertiary">{hint}</p>
        ))}
    </div>
  );
}

function shortHash(hex: string): string {
  if (hex.length <= 16) return hex;
  return hex.slice(0, 8) + "…" + hex.slice(-8);
}
