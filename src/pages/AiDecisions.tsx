import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Cpu,
  Database,
  Activity,
  User,
  Lock,
  Fingerprint,
  FileText,
  Inbox,
  FileSearch,
  type LucideIcon,
} from "lucide-react";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import CopyableCommand from "@/components/ui/CopyableCommand";
import HashDisplay from "@/components/ui/HashDisplay";
import ComplianceStatusBadge, {
  type ComplianceStatus,
} from "@/components/ui/ComplianceStatusBadge";
import type {
  ChainStatsDto,
  EventSummaryDto,
  PageResultDto,
  ReportJobDto,
} from "@/api/types";
import { fmtAbsolute } from "@/utils/dates";
import ErrorState from "@/components/ui/ErrorState";

/**
 * CARVETRACE.UI.PROD_GRADE_ESSENTIAL Phase 7 — Article 12 compliance hub, refactored.
 *
 * Architectural rule : every info on this page must be attributable to a signed event in
 * the chain or a signed report. No live-calculated stats that exist only in the UI.
 *
 * Cards are organised by Article 12 obligation. Each card points at the SIGNED ARTEFACT
 * (event hash or report canonical hash) that proves the obligation is satisfied, not at a
 * computed percentage.
 */
export default function AiDecisions() {
  const stats = useQuery({
    queryKey: ["chain", "stats"],
    queryFn: () => get<ChainStatsDto>("/chain/stats"),
    retry: false,
  });
  const recent = useQuery({
    queryKey: ["events", "recent-ai-act"],
    queryFn: () => get<PageResultDto<EventSummaryDto>>("/events", { limit: 20 }),
    retry: false,
  });
  const reportsHistory = useQuery({
    queryKey: ["reports", "history-for-hub"],
    queryFn: () => get<ReportJobDto[]>("/reports/history"),
    retry: false,
  });

  const eventsByType = stats.data?.eventsByType ?? {};
  const recentAiAct = (recent.data?.items ?? []).filter((e) =>
    isAiActEventType(e.eventType),
  );
  const latestReport = (reportsHistory.data ?? [])
    .slice()
    .sort((a, b) => b.submittedAtEpochMs - a.submittedAtEpochMs)[0];
  const latestByType = latestEventByType(recent.data?.items ?? []);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "AI Compliance" }]}
        title="AI Decisions"
        subtitle="Every status below is attributable to a signed event or signed report on the chain."
        actions={
          <Link to="/ai-decisions/coverage-report" className="btn-primary">
            Generate coverage report
          </Link>
        }
      />

      {stats.isError && (
        <ErrorState
          title="Couldn't load compliance counts"
          detail={
            stats.error instanceof Error
              ? `${stats.error.message} — capability cards below default to 0 until /chain/stats responds.`
              : undefined
          }
          onRetry={() => stats.refetch()}
        />
      )}

      <Card title="Quick actions">
        <div className="flex flex-wrap gap-2 text-sm">
          <Link to="/ai-decisions/coverage-report" className="btn-primary">
            Generate coverage report
          </Link>
          <Link to="/reports" className="btn-ghost">
            Generate audit report
          </Link>
          <Link to="/reports/history" className="btn-ghost">
            View all reports
          </Link>
          {/* CARVETRACE.UI.GRADIENT_AND_CLEANUP — Verify migrated from the
              sidebar admin section to this Quick Action. The /verify route
              stays directly reachable ; this card is the discoverable entry
              point and frames Verify as an AI Decision Evidence platform. */}
          <Link to="/verify" className="btn-ghost">
            <FileSearch size={14} className="-ml-0.5" aria-hidden />
            Verify external file
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ObligationCard
          Icon={Cpu}
          iconClass="text-icon-info"
          iconBgClass="bg-blue-50"
          title="Model registration"
          eventType="ai.model.registration"
          count={eventsByType["ai.model.registration"] ?? 0}
          latest={latestByType["ai.model.registration"]}
        />
        <ObligationCard
          Icon={Database}
          iconClass="text-icon-info"
          iconBgClass="bg-blue-50"
          title="Dataset reference"
          eventType="ai.dataset.reference"
          count={eventsByType["ai.dataset.reference"] ?? 0}
          latest={latestByType["ai.dataset.reference"]}
        />
        <ObligationCard
          Icon={Activity}
          iconClass="text-icon-crypto"
          iconBgClass="bg-violet-50"
          title="Bias monitoring"
          eventType="ai.bias.monitoring"
          count={eventsByType["ai.bias.monitoring"] ?? 0}
          latest={latestByType["ai.bias.monitoring"]}
        />
        <ObligationCard
          Icon={User}
          iconClass="text-icon-neutral"
          iconBgClass="bg-zinc-100"
          title="AI session"
          eventType="ai.session.started"
          count={eventsByType["ai.session.started"] ?? 0}
          latest={latestByType["ai.session.started"]}
        />
        <ObligationCard
          Icon={Lock}
          iconClass="text-icon-warning"
          iconBgClass="bg-amber-50"
          title="Retention policy"
          eventType="lifecycle.retention.policy.declaration"
          count={eventsByType["lifecycle.retention.policy.declaration"] ?? 0}
          latest={latestByType["lifecycle.retention.policy.declaration"]}
        />
        <ObligationCard
          Icon={Fingerprint}
          iconClass="text-icon-archive"
          iconBgClass="bg-indigo-50"
          title="Biometric match"
          eventType="ai.biometric.match"
          count={eventsByType["ai.biometric.match"] ?? 0}
          latest={latestByType["ai.biometric.match"]}
          hideWhenEmpty
        />
      </div>

      <Card title="Latest coverage report" action={
        <Link to="/ai-decisions/coverage-report" className="text-xs text-accent hover:underline">
          Run new audit
        </Link>
      }>
        {!latestReport && (
          <EmptyState
            Icon={FileText}
            title="No coverage report yet"
            description="Run your first audit to produce a signed coverage report."
            action={
              <Link to="/ai-decisions/coverage-report" className="btn-primary">
                Generate coverage report
              </Link>
            }
          />
        )}
        {latestReport && (
          <dl className="space-y-2 text-sm">
            <Row label="Job ID">
              <HashDisplay value={latestReport.jobId} truncate={16} />
            </Row>
            <Row label="Status">{latestReport.status}</Row>
            <Row label="Format">{latestReport.format}</Row>
            <Row label="Submitted">
              {fmtAbsolute(latestReport.submittedAtEpochMs)}
            </Row>
            <Row label="Action">
              <a
                href={latestReport.downloadUrl}
                className="text-xs text-accent hover:underline"
              >
                Download
              </a>
            </Row>
          </dl>
        )}
      </Card>

      <Card
        title="Recent compliance events"
        action={
          <Link to="/events" className="text-xs text-accent hover:underline">
            View all events
          </Link>
        }
      >
        {recent.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
        {recent.data && recentAiAct.length === 0 && (
          <EmptyState
            Icon={Inbox}
            title="No compliance events yet"
            description={
              <>
                Register your first model via the CLI to start producing
                compliance evidence.
              </>
            }
            action={<CopyableCommand command="carvetrace model-register" />}
          />
        )}
        {recentAiAct.length > 0 && (
          <ul className="space-y-1 text-sm">
            {recentAiAct.slice(0, 10).map((e) => (
              <li
                key={e.hash}
                className="flex items-center justify-between border-b border-slate-100 py-1 last:border-0 dark:border-slate-800"
              >
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                  {e.eventType}
                </span>
                <Link
                  to={`/events/${e.hash}`}
                  className="text-xs text-accent hover:underline"
                >
                  seq {e.seq} →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

interface ObligationProps {
  Icon: LucideIcon;
  /** CARVETRACE.UI.COLOR_DENSITY_TYPOGRAPHY — `text-icon-*` for the glyph. */
  iconClass: string;
  /** Tinted background circle behind the icon (e.g. `bg-amber-50`). */
  iconBgClass: string;
  title: string;
  eventType: string;
  count: number;
  latest?: EventSummaryDto;
  hideWhenEmpty?: boolean;
}

function ObligationCard({
  Icon,
  iconClass,
  iconBgClass,
  title,
  eventType,
  count,
  latest,
  hideWhenEmpty,
}: ObligationProps) {
  if (hideWhenEmpty && count === 0) return null;
  // CARVETRACE.UI.LAW_INDEPENDENCE Phase 1 (Tier 0 truth) — presence ≠ verified.
  // /chain/stats tallies events by schema_hash ; it does NOT run the chain-
  // resolved audits the bundled verifier runs. PRESENT is the honest label for
  // "events of this type exist" ; VERIFIED comes from CoverageReport (which
  // calls the chain-resolved Article12VerdictComputer.computeWithChain).
  const status: ComplianceStatus = count > 0 ? "PRESENT" : "GAP";
  const variant = latest ? "interactive" : "default";
  return (
    <Card
      variant={variant}
      onClick={latest ? () => (window.location.href = `/events/${latest.hash}`) : undefined}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${iconBgClass}`}
            >
              <Icon size={18} strokeWidth={1.5} className={iconClass} aria-hidden />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-display text-title-card font-semibold tracking-tight text-ink-primary">
                {title}
              </h3>
            </div>
          </div>
          <ComplianceStatusBadge status={status} />
        </div>
        {count === 0 ? (
          <p className="text-body-sm text-ink-secondary">
            No events of type <code className="code-chip">{eventType}</code> on
            the chain yet. Status closes once a producer emits a signed event
            with this schema.
          </p>
        ) : (
          <p className="text-body-sm text-ink-secondary">
            {count} signed event{count === 1 ? "" : "s"} of type{" "}
            <code className="code-chip">{eventType}</code> on the chain.
            Chain-resolved verification (binding, precedence, producer match) is
            run by the bundled verifier — see the evidence-coverage audit for
            the VERIFIED verdict.
          </p>
        )}
        {latest && (
          <Link
            to={`/events/${latest.hash}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:text-brand-900"
            onClick={(e) => e.stopPropagation()}
          >
            View latest event →
          </Link>
        )}
      </div>
    </Card>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="font-mono text-xs">{children}</dd>
    </div>
  );
}

function latestEventByType(items: EventSummaryDto[]): Record<string, EventSummaryDto> {
  const byType: Record<string, EventSummaryDto> = {};
  for (const e of items) {
    if (!e.eventType) continue;
    if (!byType[e.eventType] || e.seq > byType[e.eventType].seq) {
      byType[e.eventType] = e;
    }
  }
  return byType;
}

const AI_ACT_PREFIXES = ["ai.", "lifecycle.retention."] as const;

function isAiActEventType(t?: string): boolean {
  if (!t) return false;
  return AI_ACT_PREFIXES.some((p) => t.startsWith(p));
}
