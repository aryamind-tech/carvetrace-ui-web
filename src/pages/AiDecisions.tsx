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
  CheckCircle2,
  AlertTriangle,
  Link2,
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
  RecentDecisionsDto,
  ReportJobDto,
} from "@/api/types";
import { fmtAbsolute } from "@/utils/dates";
import ErrorState from "@/components/ui/ErrorState";

/**
 * CARVETRACE.LAW_INDEPENDENCE Phase A2 (UI) — AiDecisions page leads with the bound pair.
 *
 * The unit is the AI decision paired with its cryptographically-bound human oversight. The
 * top card is the per-decision evidence feed (pair-as-headline) ; the capability grid demotes
 * to a SUPPORTING band below.
 *
 * Tier-0 truth (carried forward from earlier phases) : the per-obligation badge stays at
 * PRESENT, not VERIFIED. PRESENT = "events of this type exist on the chain" — what
 * /chain/stats can answer cheaply. VERIFIED comes from the chain-resolved
 * Article12VerdictComputer which the bundled WASM verifier re-derives ; that surface lives
 * in the AI Evidence Coverage report.
 *
 * No hardware-attestation claim anywhere : signatures are software (PKCS#11 optional), no
 * "TPM" or "hardware root of trust" wording. Re-verification is what makes the evidence
 * usable.
 */
export default function AiDecisions() {
  const decisions = useQuery({
    queryKey: ["dashboard", "recent-decisions"],
    queryFn: () =>
      get<RecentDecisionsDto>("/dashboard/recent-decisions", { limit: 10 }),
    retry: false,
  });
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

  const allDecisions = decisions.data?.decisions ?? [];
  const totalInferences = decisions.data?.totalInferences ?? 0;
  // Show newest first ; backend returns chain-seq ascending.
  const visibleDecisions = [...allDecisions].reverse();

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "AI Decisions" }]}
        title="AI Decisions"
        subtitle="Every AI decision below carries cryptographic proof of which human reviewed it — re-verifiable by anyone holding the producer's public key, without trusting CarveTrace."
        actions={
          <Link to="/ai-decisions/coverage-report" className="btn-primary">
            Generate coverage report
          </Link>
        }
      />

      {/* PRIMARY UNIT — bound inference↔oversight pairs. This is the regulator-facing
          headline ; the capability grid below is supporting context. */}
      <Card
        title="Recent decisions with bound oversight"
        action={
          <Link to="/ai-decisions/coverage-report" className="text-xs text-accent hover:underline">
            Generate signed coverage report →
          </Link>
        }
      >
        {decisions.isLoading && (
          <p className="text-sm text-slate-500">Loading…</p>
        )}
        {decisions.isError && (
          <ErrorState
            title="Couldn't load recent decisions"
            detail={
              decisions.error instanceof Error
                ? decisions.error.message
                : undefined
            }
            onRetry={() => decisions.refetch()}
          />
        )}
        {decisions.data && allDecisions.length === 0 && (
          <EmptyState
            Icon={Inbox}
            title="No AI inferences yet"
            description={
              <>
                Emit your first AI inference event via the SDK or CLI to start
                producing bound-pair evidence.
              </>
            }
            action={<CopyableCommand command="carvetrace model-register" />}
          />
        )}
        {allDecisions.length > 0 && (
          <div className="space-y-4">
            <p className="text-xs italic text-slate-500">
              Showing the {visibleDecisions.length} most recent of{" "}
              {totalInferences} inference{totalInferences === 1 ? "" : "s"} on
              the chain. Each pair below is the same dossier shape the signed
              AI Evidence Coverage report renders.
            </p>
            <ul className="space-y-3">
              {visibleDecisions.map((d) => (
                <BoundPairRow
                  key={d.inferenceEventHash}
                  decision={d}
                />
              ))}
            </ul>
          </div>
        )}
      </Card>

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
          <Link to="/verify" className="btn-ghost">
            <FileSearch size={14} className="-ml-0.5" aria-hidden />
            Verify external file
          </Link>
        </div>
      </Card>

      {/* SUPPORTING BAND — capability grid. Demoted from headline (was the primary unit
          before Phase A2) ; kept because it's the right surface for "is each obligation
          even being recorded on the chain?". The verdict shown here is PRESENT (Tier-0
          truth) — VERIFIED comes from the signed coverage report linked above. */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Capability presence (chain-side recording)
        </h2>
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
      </div>

      <Card
        title="Latest coverage report"
        action={
          <Link to="/ai-decisions/coverage-report" className="text-xs text-accent hover:underline">
            Run new audit
          </Link>
        }
      >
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

interface BoundPairProps {
  decision: RecentDecisionsDto["decisions"][number];
}

/**
 * One dossier row — AI side on the left, binding ribbon in the middle, human side on the
 * right. Honest GAP rendering when no oversight bound. Mirrors the report's dossier shape.
 */
function BoundPairRow({ decision: d }: BoundPairProps) {
  const hasOversight = d.oversight !== null;
  const action = d.oversight?.action ?? "";
  const isException =
    hasOversight && (action === "override" || action === "escalate");

  let ribbonClass = "border-emerald-400 bg-emerald-50";
  let ribbonText = "APPROVED";
  let RibbonIcon: LucideIcon = CheckCircle2;
  let ribbonIconClass = "text-emerald-600";
  if (!hasOversight) {
    ribbonClass = "border-rose-400 bg-rose-50";
    ribbonText = "GAP";
    RibbonIcon = AlertTriangle;
    ribbonIconClass = "text-rose-600";
  } else if (isException) {
    ribbonClass = "border-amber-400 bg-amber-50";
    ribbonText = action.toUpperCase();
    RibbonIcon = AlertTriangle;
    ribbonIconClass = "text-amber-600";
  }

  return (
    <li className="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
          #{d.inferenceChainSeq}
        </span>
        <span>·</span>
        <span className="font-mono">{d.inferenceTimestampUtc}</span>
        <span>·</span>
        <Link
          to={`/events/${d.inferenceEventHash}`}
          className="font-mono text-accent hover:underline"
        >
          {d.inferenceEventHash.slice(0, 16)}…
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_auto_1fr]">
        {/* AI side */}
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            AI decision
          </div>
          <div className="text-sm font-semibold text-ink-primary">
            {d.modelId || "—"}
            {d.modelVersion ? ` v${d.modelVersion}` : ""}
          </div>
          {d.subjectPseudonym && (
            <div className="text-xs text-slate-500">
              subject{" "}
              <code className="font-mono">{shortHex(d.subjectPseudonym)}</code>
            </div>
          )}
          <div className="text-xs text-ink-primary">
            {d.decisionOption ?? "—"}{" "}
            {d.confidence !== null && (
              <span className="text-slate-500">
                (conf {d.confidence.toFixed(4)})
              </span>
            )}
          </div>
          {d.modelArtifactHash && (
            <ParityChip label="model" hash={d.modelArtifactHash} />
          )}
          {d.inputBlobHash && (
            <ParityChip label="input" hash={d.inputBlobHash} />
          )}
          {d.governingPolicyHash && (
            <ParityChip label="policy" hash={d.governingPolicyHash} />
          )}
        </div>
        {/* Binding ribbon — visual hero */}
        <div
          className={`flex flex-col items-center justify-center rounded-md border-2 ${ribbonClass} px-3 py-2 text-center`}
        >
          <RibbonIcon size={16} className={ribbonIconClass} aria-hidden />
          <div className="mt-1 text-[10px] font-bold uppercase tracking-wider">
            {ribbonText}
          </div>
          {hasOversight && (
            <div className="mt-0.5 flex items-center gap-1 text-[9px] text-slate-600">
              <Link2 size={9} aria-hidden />
              cryptographically bound
            </div>
          )}
        </div>
        {/* Human side */}
        <div className="space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Human oversight
          </div>
          {hasOversight ? (
            <>
              <div className="text-sm font-semibold text-ink-primary">
                <code className="font-mono text-xs">
                  {shortHex(d.oversight!.reviewerId)}
                </code>
              </div>
              <div className="text-xs text-slate-500">
                {d.oversight!.oversightTimestampUtc}
              </div>
              {d.oversight!.rationale && (
                <div className="border-l-2 border-slate-200 pl-2 text-xs italic text-slate-600 dark:border-slate-700 dark:text-slate-400">
                  {truncate(d.oversight!.rationale, 140)}
                </div>
              )}
            </>
          ) : (
            <div className="text-xs text-rose-700 dark:text-rose-400">
              No oversight event references this decision on the chain. Use{" "}
              <code className="font-mono">verify_oversight_binding</code> on
              the bundle's <code className="font-mono">raw/events.proto</code>{" "}
              to re-derive.
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

function ParityChip({ label, hash }: { label: string; hash: string }) {
  return (
    <div className="text-[10px] text-slate-500">
      <span className="mr-1 font-mono font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </span>
      <code className="font-mono">{shortHex(hash)}</code>
    </div>
  );
}

function shortHex(s: string): string {
  if (!s) return "";
  return s.length > 16 ? `${s.slice(0, 16)}…` : s;
}

function truncate(s: string, max: number): string {
  if (!s) return "";
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

interface ObligationProps {
  Icon: LucideIcon;
  iconClass: string;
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
  // Tier-0 truth (preserved from earlier phases) : presence ≠ verified.
  // /chain/stats tallies events by schema_hash ; the chain-resolved audit lives in the
  // signed AI Evidence Coverage report.
  const status: ComplianceStatus = count > 0 ? "PRESENT" : "GAP";
  const variant = latest ? "interactive" : "default";
  return (
    <Card
      variant={variant}
      onClick={
        latest ? () => (window.location.href = `/events/${latest.hash}`) : undefined
      }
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
