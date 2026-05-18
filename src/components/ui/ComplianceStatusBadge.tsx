import StatusBadge from "@/components/ui/StatusBadge";

export type ComplianceStatus = "COVERED" | "PARTIAL" | "GAP" | "UNKNOWN";

interface Props {
  status: ComplianceStatus;
  tooltip?: string;
}

/**
 * CARVETRACE.UI.PREMIUM_POLISH — thin alias around the canonical StatusBadge.
 * Existing consumers (AiCompliance hub, ArticleVerdictCard) pass uppercase
 * COVERED/PARTIAL/GAP/UNKNOWN; we map them to the StatusBadge status type.
 */
export default function ComplianceStatusBadge({ status, tooltip }: Props) {
  const mapped =
    status === "COVERED"
      ? "covered"
      : status === "GAP"
      ? "gap"
      : status === "PARTIAL"
      ? "gap"
      : "pending";
  const label =
    status === "PARTIAL" ? "PARTIAL" : status === "UNKNOWN" ? "UNKNOWN" : undefined;
  return (
    <span title={tooltip}>
      <StatusBadge status={mapped as never} label={label} />
    </span>
  );
}
