import StatusBadge from "@/components/ui/StatusBadge";

export type ComplianceStatus =
  | "VERIFIED"
  | "PARTIAL"
  | "GAP"
  | "UNKNOWN"
  // CARVETRACE.UI.LAW_INDEPENDENCE Phase 1 (Tier 0 truth) — distinguish bare
  // presence-of-events from a chain-resolved binding/precedence verdict. PRESENT
  // means "events of the right type are on chain" but the chain-resolved audit
  // that the bundled verifier runs has not been asserted at this surface. The
  // ArticleVerdictCard reads VERIFIED (or PARTIAL / GAP) from the chain-resolved
  // backend ; the AiDecisions ObligationCards read PRESENT from /chain/stats.
  | "PRESENT"
  // Legacy alias retained so existing call sites that still pass "COVERED" don't
  // visually break ; ComplianceStatusBadge maps it to VERIFIED's appearance.
  | "COVERED";

interface Props {
  status: ComplianceStatus;
  tooltip?: string;
}

/**
 * CARVETRACE.UI.PREMIUM_POLISH — thin alias around the canonical StatusBadge.
 * Phase 1 (Tier 0 truth) split : VERIFIED = chain-resolved binding/precedence
 * pass ; PRESENT = events of the right shape exist on chain but the chain-
 * resolved audit's verdict is computed elsewhere. The bundled verifier's
 * verdict is the source of truth ; the dashboard surfaces PRESENT honestly
 * rather than mis-labelling presence as coverage.
 */
export default function ComplianceStatusBadge({ status, tooltip }: Props) {
  const mapped =
    status === "VERIFIED" || status === "COVERED"
      ? "covered"
      : status === "PRESENT"
      ? "pending"
      : status === "GAP"
      ? "gap"
      : status === "PARTIAL"
      ? "gap"
      : "pending";
  const label =
    status === "VERIFIED"
      ? "VERIFIED"
      : status === "PRESENT"
      ? "PRESENT"
      : status === "PARTIAL"
      ? "PARTIAL"
      : status === "UNKNOWN"
      ? "UNKNOWN"
      : undefined;
  return (
    <span title={tooltip}>
      <StatusBadge status={mapped as never} label={label} />
    </span>
  );
}
