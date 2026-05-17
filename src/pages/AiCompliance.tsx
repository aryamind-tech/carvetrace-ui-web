import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import ComplianceStatusBadge, {
  type ComplianceStatus,
} from "@/components/ui/ComplianceStatusBadge";
import type { ChainStatsDto, EventSummaryDto, PageResultDto } from "@/api/types";

/**
 * CARVETRACE.UI.AI_ACT_INTEGRATION — Article 12 compliance hub. The single
 * entry-point a compliance officer needs : status of each Article 12 obligation,
 * quick actions for the most common workflows, recent AI Act event activity.
 *
 * Status mapping (derived from chain stats — does NOT yet call dedicated
 * /ai-act/coverage endpoints, those are part of the backend follow-up) :
 *   - ModelRegistration > 0 → 12.1 / Annex IV §1 COVERED
 *   - DatasetReference  > 0 → Annex IV §2 COVERED
 *   - BiasMonitoring    > 0 → 12.1 (Accuracy & Robustness) COVERED
 *   - AiSessionStarted  > 0 → 12.2(a) PARTIAL (operator-identification
 *     depth requires per-event audit, deferred)
 *   - RetentionPolicy*  > 0 → 12.3 COVERED
 *   - BiometricMatch    > 0 → 12.2(c) / 12.4 COVERED (when biometric in use)
 */
export default function AiCompliance() {
  const stats = useQuery({
    queryKey: ["chain", "stats"],
    queryFn: () => get<ChainStatsDto>("/chain/stats"),
    retry: false,
  });
  const recent = useQuery({
    queryKey: ["events", "recent-ai-act"],
    queryFn: () => get<PageResultDto<EventSummaryDto>>("/events", { limit: 10 }),
    retry: false,
  });

  const cov = deriveCoverage(stats.data?.eventsByType ?? {});
  const recentAiAct = (recent.data?.items ?? []).filter((e) => isAiActEventType(e.eventType));

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Act compliance</h1>
          <p className="text-sm text-slate-500">
            Article 12 coverage status, quick actions, and recent AI Act event activity.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <ObligationCard
          article="Article 12.1 + Annex IV §1"
          title="Model registration"
          status={cov.modelRegistration}
          detail={`${stats.data?.eventsByType?.["ai.model.registration"] ?? 0} ModelRegistrationEvent(s) on chain`}
        />
        <ObligationCard
          article="Annex IV §2"
          title="Dataset governance"
          status={cov.datasetReference}
          detail={`${stats.data?.eventsByType?.["ai.dataset.reference"] ?? 0} DatasetReferenceEvent(s) on chain`}
        />
        <ObligationCard
          article="Article 15"
          title="Bias monitoring"
          status={cov.biasMonitoring}
          detail={`${stats.data?.eventsByType?.["ai.bias.monitoring"] ?? 0} BiasMonitoringEvent(s) on chain`}
        />
        <ObligationCard
          article="Article 12.2(a)"
          title="Sessions + operator identification"
          status={cov.sessions}
          detail={`${stats.data?.eventsByType?.["ai.session.started"] ?? 0} session(s) recorded — per-event operator audit deferred to backend follow-up`}
        />
        <ObligationCard
          article="Article 12.3"
          title="Retention enforcement"
          status={cov.retention}
          detail={`${(stats.data?.eventsByType?.["lifecycle.retention.policy.declaration"] ?? 0)} policy declaration(s)`}
        />
        <ObligationCard
          article="Article 12.2(c) + 12.4"
          title="Biometric matches"
          status={cov.biometric}
          detail={`${stats.data?.eventsByType?.["ai.biometric.match"] ?? 0} BiometricMatchEvent(s) on chain (hidden if 0 — biometric is opt-in)`}
        />
      </div>

      <Card title="Quick actions">
        <div className="flex flex-wrap gap-2 text-sm">
          <Link to="/reports" className="btn-primary">
            Generate Annex IV supplement
          </Link>
          <a
            className="btn-ghost"
            href="https://github.com/aryamind-tech/carvetrace/blob/main/docs/ai-act-events.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Register model (CLI guide)
          </a>
          <a
            className="btn-ghost"
            href="https://github.com/aryamind-tech/carvetrace/blob/main/docs/article-12-3-retention.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Configure retention (CLI guide)
          </a>
          <a
            className="btn-ghost"
            href="https://github.com/aryamind-tech/carvetrace/blob/main/docs/article-12-2a-operator-identification.md"
            target="_blank"
            rel="noopener noreferrer"
          >
            Operator audit (CLI guide)
          </a>
        </div>
      </Card>

      <Card
        title="Recent AI Act events"
        action={
          <Link to="/events" className="text-xs text-accent hover:underline">
            View all events
          </Link>
        }
      >
        {recent.isLoading && <p className="text-slate-500 text-sm">Loading…</p>}
        {recent.data && recentAiAct.length === 0 && (
          <p className="text-slate-500 text-sm">
            No AI Act events recorded yet. Get started by registering your first model via the{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
              carvetrace model-register
            </code>{" "}
            CLI.
          </p>
        )}
        {recentAiAct.length > 0 && (
          <ul className="space-y-1 text-sm">
            {recentAiAct.map((e) => (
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
  article: string;
  title: string;
  status: ComplianceStatus;
  detail: string;
}

function ObligationCard({ article, title, status, detail }: ObligationProps) {
  return (
    <Card>
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">{article}</p>
            <h3 className="text-sm font-semibold">{title}</h3>
          </div>
          <ComplianceStatusBadge status={status} />
        </div>
        <p className="text-xs text-slate-500">{detail}</p>
      </div>
    </Card>
  );
}

interface Coverage {
  modelRegistration: ComplianceStatus;
  datasetReference: ComplianceStatus;
  biasMonitoring: ComplianceStatus;
  sessions: ComplianceStatus;
  retention: ComplianceStatus;
  biometric: ComplianceStatus;
}

function deriveCoverage(eventsByType: Record<string, number>): Coverage {
  const count = (k: string) => eventsByType[k] ?? 0;
  return {
    modelRegistration: count("ai.model.registration") > 0 ? "COVERED" : "GAP",
    datasetReference: count("ai.dataset.reference") > 0 ? "COVERED" : "GAP",
    biasMonitoring: count("ai.bias.monitoring") > 0 ? "COVERED" : "GAP",
    sessions: count("ai.session.started") > 0 ? "PARTIAL" : "GAP",
    retention:
      count("lifecycle.retention.policy.declaration") > 0 ? "COVERED" : "GAP",
    biometric:
      count("ai.biometric.match") > 0 ? "COVERED" : "UNKNOWN",
  };
}

const AI_ACT_PREFIXES = ["ai.", "lifecycle.retention."] as const;

function isAiActEventType(t?: string): boolean {
  if (!t) return false;
  return AI_ACT_PREFIXES.some((p) => t.startsWith(p));
}
