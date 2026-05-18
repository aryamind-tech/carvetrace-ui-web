import clsx from "clsx";

export type ComplianceStatus = "COVERED" | "PARTIAL" | "GAP" | "UNKNOWN";

interface Props {
  status: ComplianceStatus;
  tooltip?: string;
}

// v0.3 polish — GAP moves from pale rose to amber. Pale red on white had poor
// contrast and read as "error", not "missing"; amber signals "attention needed"
// without alarming an operator who expects a fresh-start gap.
const STYLES: Record<ComplianceStatus, string> = {
  COVERED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  PARTIAL: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  GAP: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  UNKNOWN: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

const LABELS: Record<ComplianceStatus, string> = {
  COVERED: "Covered",
  PARTIAL: "Partial",
  GAP: "Gap",
  UNKNOWN: "Unknown",
};

export default function ComplianceStatusBadge({ status, tooltip }: Props) {
  return (
    <span
      title={tooltip}
      className={clsx(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium",
        STYLES[status],
      )}
    >
      {LABELS[status]}
    </span>
  );
}
