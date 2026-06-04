import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { get, post } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import HashDisplay from "@/components/ui/HashDisplay";
import MetricCard from "@/components/dashboard/MetricCard";
import TimeRangeSelector, {
  presetWindow,
  type TimeRangePreset,
} from "@/components/dashboard/TimeRangeSelector";
import TimeSeriesChart from "@/components/dashboard/TimeSeriesChart";
import DonutChart from "@/components/dashboard/DonutChart";
import ModelDistributionChart from "@/components/dashboard/ModelDistributionChart";
import RiskIndicatorTable from "@/components/dashboard/RiskIndicatorTable";
import CryptoStateCompactPanel from "@/components/dashboard/CryptoStateCompactPanel";
import { useCanPerform } from "@/contexts/AuthContext";
import type {
  DashboardCryptoStateDto,
  DashboardEventsOverTimeDto,
  DashboardModelDistributionDto,
  DashboardOversightStatsDto,
  DashboardRecentActivityDto,
  DashboardRiskIndicatorsDto,
  DashboardTypeDistributionDto,
  IntegrityResultDto,
} from "@/api/types";
import { fmtRelative } from "@/utils/dates";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — operator's first screen rewritten
 * as a business-metrics dashboard. The v0.3 crypto-state-only layout (chain head /
 * Bitcoin anchor / chain integrity / outbox tiles) is collapsed into the
 * {@link CryptoStateCompactPanel} at the bottom ; the new hero focuses on AI
 * decisions / oversight / risk indicators sourced from {@code /api/v1/dashboard/*}
 * (Phase 3a backend).
 */
export default function Dashboard() {
  const canGenerateReport = useCanPerform("generate_report");
  const canVerify = useCanPerform("verify_file");
  const canRunIntegrity = useCanPerform("run_integrity_check");
  const queryClient = useQueryClient();

  const [range, setRange] = useState<TimeRangePreset>("7d");
  const window = presetWindow(range);
  const rangeParams = { from: window.fromHlc, to: window.toHlc };

  const eventsOverTime = useQuery({
    queryKey: ["dashboard", "events-over-time", range],
    queryFn: () =>
      get<DashboardEventsOverTimeDto>("/dashboard/events-over-time", {
        ...rangeParams,
        bucket: range === "24h" ? "hour" : "day",
      }),
  });
  const typeDistribution = useQuery({
    queryKey: ["dashboard", "type-distribution", range],
    queryFn: () =>
      get<DashboardTypeDistributionDto>("/dashboard/type-distribution", rangeParams),
  });
  const modelDistribution = useQuery({
    queryKey: ["dashboard", "model-distribution", range],
    queryFn: () =>
      get<DashboardModelDistributionDto>("/dashboard/model-distribution", rangeParams),
  });
  const oversight = useQuery({
    queryKey: ["dashboard", "oversight-stats", range],
    queryFn: () =>
      get<DashboardOversightStatsDto>("/dashboard/oversight-stats", rangeParams),
  });
  const risk = useQuery({
    queryKey: ["dashboard", "risk-indicators", range],
    queryFn: () =>
      get<DashboardRiskIndicatorsDto>("/dashboard/risk-indicators", rangeParams),
  });
  const recent = useQuery({
    queryKey: ["dashboard", "recent-activity"],
    queryFn: () => get<DashboardRecentActivityDto>("/dashboard/recent-activity", { limit: 10 }),
  });
  const crypto = useQuery({
    queryKey: ["dashboard", "crypto-state"],
    queryFn: () => get<DashboardCryptoStateDto>("/dashboard/crypto-state"),
  });
  const runIntegrity = useMutation({
    mutationFn: () => post<IntegrityResultDto>("/integrity/check"),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dashboard", "crypto-state"] }),
  });

  // Auto-run integrity check on mount when the chain has events but no result yet —
  // a prospect landing on the dashboard expects PASS or FAIL, not a "PENDING" badge
  // that requires a manual click. The mutation is idempotent and finishes in ms.
  useEffect(() => {
    // Auto-run guards :
    // - chain non-empty (no point checking an empty log)
    // - integrity result missing (don't re-run if we already have PASS/FAIL)
    // - not already in flight (Strict Mode double-render protection)
    // - !isError : if the previous run failed, stop auto-firing — a 500 backend would
    //   otherwise re-trigger on every re-render and flood the endpoint. Operator
    //   clicks the manual "Run integrity check now" to retry deliberately.
    // - role gate : VIEWER without permission falls through silently rather than 403'ing.
    if (
      crypto.data &&
      crypto.data.integrity == null &&
      (crypto.data.chainHead?.eventCount ?? 0) > 0 &&
      !runIntegrity.isPending &&
      !runIntegrity.isError &&
      canRunIntegrity
    ) {
      runIntegrity.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crypto.data?.integrity, crypto.data?.chainHead?.eventCount]);

  // Hero metrics derived from the same queries (avoid a separate "summary"
  // endpoint — every value here is already on the wire for the charts).
  const totalDecisions = eventsOverTime.data
    ? eventsOverTime.data.buckets.reduce((s, b) => s + b.totalCount, 0)
    : 0;
  // Treat "first load in flight" and "auto-run firing" as loading, not PENDING — the
  // PENDING label is reserved for an integrity result that the backend explicitly
  // returned as pending. Otherwise the MetricCard should show its loading skeleton.
  const integrityLoading = crypto.isLoading || runIntegrity.isPending;
  const integrityStatus = crypto.data?.integrity?.status ?? "PENDING";
  // CARVETRACE.FORGEABILITY Phase U4 (2026-06-04) — IntegrityService emits
  // "PASS (AUTHENTICATED)" or "PASS (HASH-ONLY)" since Phase A. The pre-U4 tone
  // comparison was `integrityStatus === "PASS"` — a literal-string match that NEVER
  // hits either of the new forms, so the tile rendered neutral/yellow for every
  // passing chain. U4 parses the structured form : any "PASS …" → ok ; FAIL → danger.
  const integrityTone = integrityStatus.startsWith("PASS")
    ? "ok"
    : integrityStatus === "FAIL"
      ? "danger"
      : "neutral";
  const oversightRate = oversight.data ? Math.round(oversight.data.coverageRate * 100) : 0;
  const oversightTone =
    oversightRate >= 80 ? "ok" : oversightRate >= 50 ? "warn" : "danger";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Operational view of AI decisions, oversight coverage, and risk indicators."
        actions={<TimeRangeSelector value={range} onChange={setRange} />}
      />

      {/* Hero metrics row */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <MetricCard
          label="AI decisions"
          value={totalDecisions.toLocaleString()}
          subLabel={`in the last ${range}`}
          drillTo="/events"
          drillLabel="Browse events"
          loading={eventsOverTime.isLoading}
          error={eventsOverTime.isError}
        />
        <MetricCard
          label="Oversight coverage"
          value={`${oversightRate}%`}
          subLabel={
            oversight.data
              ? `${oversight.data.oversightCount} / ${oversight.data.inferenceCount} decisions`
              : undefined
          }
          tone={oversight.data ? oversightTone : "neutral"}
          drillTo="/ai-decisions"
          drillLabel="AI compliance hub"
          loading={oversight.isLoading}
          error={oversight.isError}
          empty={!oversight.isLoading && oversight.data?.inferenceCount === 0}
        />
        <MetricCard
          label="Chain integrity"
          value={integrityStatus}
          subLabel={
            crypto.data?.integrity?.eventsChecked
              ? `${crypto.data.integrity.eventsChecked} events checked`
              : runIntegrity.isPending
                ? "verifying chain…"
                : "not run yet"
          }
          tone={integrityTone}
          drillTo="/settings"
          drillLabel="System info"
          loading={integrityLoading}
          error={crypto.isError}
        />
      </div>

      {/* Cold-load skeleton (Phase 3a Q2 guard) — replaced as soon as the first
          chart query resolves. Keeps the user from staring at a blank dashboard
          on a 100k-event cold cache. */}
      {eventsOverTime.isLoading && (
        <p className="text-center text-xs italic text-slate-500">
          Computing operational metrics from chain history…
        </p>
      )}

      {/* Time series + distributions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title={`Events over time (${range})`}>
          <TimeSeriesChart data={eventsOverTime.data} loading={eventsOverTime.isLoading} />
        </Card>
        <Card title="Top models">
          <ModelDistributionChart
            data={modelDistribution.data}
            loading={modelDistribution.isLoading}
          />
        </Card>
        <Card title="Event types">
          <DonutChart
            data={
              typeDistribution.data?.eventTypes.map((e) => ({
                label: e.eventType || "untyped",
                value: e.count,
              })) ?? []
            }
            loading={typeDistribution.isLoading}
          />
        </Card>
        <Card title="Decision outcomes">
          <DonutChart
            data={
              typeDistribution.data?.outcomes
                .filter((o) => !o.outcome.startsWith("undecoded_schema_hash="))
                .map((o) => ({
                  label: o.outcome,
                  value: o.count,
                })) ?? []
            }
            loading={typeDistribution.isLoading}
            caveat={
              modelDistribution.data
                ? `from ${modelDistribution.data.sampleSize} decoded samples (sample-biased)`
                : undefined
            }
          />
        </Card>
      </div>

      {/* Risk indicators */}
      <Card title="Risk indicators">
        <RiskIndicatorTable data={risk.data} loading={risk.isLoading} />
      </Card>

      {/* Quick actions + recent events */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Quick actions">
          <div className="space-y-4">
            {/* Operational : day-to-day compliance workflow. */}
            <div className="space-y-2">
              <p className="text-eyebrow font-semibold uppercase text-ink-tertiary">
                Operational
              </p>
              <div className="flex flex-col gap-2">
                <Link to="/ai-decisions" className="btn-primary">
                  Open AI compliance hub
                </Link>
                {canGenerateReport && (
                  <Link to="/reports" className="btn-ghost">
                    Generate audit-trail supplement
                  </Link>
                )}
              </div>
            </div>
            {/* Forensic : verify cryptographic integrity of artefacts or chain state. */}
            {(canVerify || canRunIntegrity) && (
              <div className="space-y-2">
                <p className="text-eyebrow font-semibold uppercase text-ink-tertiary">
                  Forensic
                </p>
                <div className="flex flex-col gap-2">
                  {canVerify && (
                    <Link to="/verify" className="btn-ghost">
                      Verify a file
                    </Link>
                  )}
                  {canRunIntegrity && (
                    <button
                      type="button"
                      onClick={() => runIntegrity.mutate()}
                      disabled={runIntegrity.isPending}
                      className="btn-ghost"
                    >
                      {runIntegrity.isPending
                        ? "Running integrity check…"
                        : "Run integrity check now"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card
          title="Recent events"
          className="lg:col-span-2"
          action={
            <Link to="/events" className="text-xs text-accent hover:underline">
              View all
            </Link>
          }
        >
          {recent.isLoading && <p className="text-sm text-slate-500">Loading…</p>}
          {recent.data && recent.data.events.length === 0 && (
            <p className="text-sm text-slate-500">No events yet.</p>
          )}
          {recent.data && recent.data.events.length > 0 && (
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
                {recent.data.events.map((e) => (
                  <tr key={e.hash} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-2">
                      <Link to={`/events/${e.hash}`} className="text-accent hover:underline">
                        {e.seq}
                      </Link>
                    </td>
                    <td className="py-2">{e.eventType || "—"}</td>
                    <td className="py-2 text-slate-500">
                      {fmtRelative(e.hlc)}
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

      {/* Compact crypto state — was the v0.3 hero, now demoted to footer. */}
      <Card title="Cryptographic state">
        <CryptoStateCompactPanel data={crypto.data} loading={crypto.isLoading} />
      </Card>
    </div>
  );
}

