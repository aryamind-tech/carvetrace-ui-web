import clsx from "clsx";

type Verdict =
  | "VERIFIED"
  | "VERIFIED_WITH_WARNINGS"
  | "PASSED_WITH_GAPS"
  | "TAMPERING_DETECTED"
  | "FAILED"
  | "ERROR";

interface Props {
  verdict: Verdict | string;
  size?: "sm" | "md" | "lg";
}

export default function VerdictBadge({ verdict, size = "sm" }: Props) {
  const positive = verdict === "VERIFIED";
  const warn = verdict === "VERIFIED_WITH_WARNINGS" || verdict === "PASSED_WITH_GAPS";
  const negative = ["FAILED", "TAMPERING_DETECTED", "ERROR"].includes(verdict);
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-md font-medium",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm",
        size === "lg" && "px-3 py-1.5 text-base",
        positive && "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
        warn && "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
        negative && "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
        !positive && !warn && !negative && "bg-slate-100 text-slate-700",
      )}
    >
      {verdict}
    </span>
  );
}
