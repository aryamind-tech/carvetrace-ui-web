import { Link } from "react-router-dom";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import ComplianceStatusBadge, {
  type ComplianceStatus,
} from "@/components/ui/ComplianceStatusBadge";
import { capabilityLabelFor } from "@/components/ui/capabilityLabels";
import type { ArticleVerdictDto } from "@/api/types";

interface Props {
  verdict: ArticleVerdictDto;
}

/**
 * CARVETRACE.UI.PROD_GRADE_ESSENTIAL F3 — shared component used by the audit results page
 * and (optionally) by the AI compliance hub for per-article drill-down.
 */
export default function ArticleVerdictCard({ verdict }: Props) {
  const status = mapVerdictToStatus(verdict.verdict);
  return (
    <Card>
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Capability
            </p>
            <h3 className="text-sm font-semibold">
              {capabilityLabelFor(verdict.articleReference)}
            </h3>
          </div>
          <ComplianceStatusBadge status={status} />
        </div>
        <p className="text-xs text-slate-500">
          {verdict.eventsCount} event{verdict.eventsCount === 1 ? "" : "s"} in the audited period
        </p>
        {verdict.recommendation && (
          <p className="rounded bg-amber-50 px-2 py-1 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            <span className="font-semibold">Recommendation : </span>
            {verdict.recommendation}
          </p>
        )}
        {verdict.evidenceEventHashes.length > 0 && (
          <details className="text-xs">
            <summary className="cursor-pointer text-slate-500 hover:text-slate-700">
              Sample evidence ({verdict.evidenceEventHashes.length})
            </summary>
            <ul className="mt-1 space-y-1 pl-3">
              {verdict.evidenceEventHashes.map((h) => (
                <li key={h}>
                  <Link
                    to={`/events/${h}`}
                    className="text-accent hover:underline"
                  >
                    <HashDisplay value={h} truncate={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Card>
  );
}

function mapVerdictToStatus(verdict: string): ComplianceStatus {
  switch (verdict) {
    // CARVETRACE.UI.LAW_INDEPENDENCE Phase 1 (Tier 0 truth) — the verdict
    // computer's "COVERED" string IS the chain-resolved binding/precedence
    // verdict (post-U1 Article12VerdictComputer.computeWithChain). Surface
    // it as VERIFIED so the chip's wording matches what was actually proven.
    case "COVERED":
      return "VERIFIED";
    case "PARTIAL":
      return "PARTIAL";
    case "GAP":
      return "GAP";
    default:
      return "UNKNOWN";
  }
}
