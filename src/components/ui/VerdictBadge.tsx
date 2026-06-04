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

/**
 * CARVETRACE.FORGEABILITY Phase U4 (2026-06-04) — distinguish PASS (AUTHENTICATED)
 * vs PASS (HASH-ONLY) at the chip level so a prospect reading a verdict ALWAYS knows
 * whether per-event producer signatures were validated. Pre-U4 both collapsed to a
 * bare "VERIFIED" chip and the prospect could not tell which scope ran. The
 * IntegrityService emits "PASS (AUTHENTICATED)" / "PASS (HASH-ONLY)" structured strings
 * since Phase A ; we surface those literally in the chip label, both tones green.
 */
function inferTone(verdict: string): "positive" | "warn" | "negative" | "neutral" {
  if (verdict === "VERIFIED" || verdict.startsWith("PASS")) return "positive";
  if (verdict === "VERIFIED_WITH_WARNINGS" || verdict === "PASSED_WITH_GAPS") return "warn";
  if (["FAILED", "TAMPERING_DETECTED", "ERROR"].includes(verdict)) return "negative";
  return "neutral";
}

export default function VerdictBadge({ verdict, size = "sm" }: Props) {
  const tone = inferTone(verdict);
  // Phase U4 — surface the AUTHENTICATED / HASH-ONLY scope qualifier in a sub-chip so
  // the badge can render compactly while the auditor still sees which scope ran.
  let label: string = verdict;
  let qualifier: string | null = null;
  if (verdict === "PASS (AUTHENTICATED)") {
    label = "VERIFIED";
    qualifier = "authenticated";
  } else if (verdict === "PASS (HASH-ONLY)") {
    label = "VERIFIED";
    qualifier = "hash-only";
  }
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-md font-medium",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-sm",
        size === "lg" && "px-3 py-1.5 text-base",
        tone === "positive" &&
          "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
        tone === "warn" && "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
        tone === "negative" && "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
        tone === "neutral" && "bg-slate-100 text-slate-700",
      )}
    >
      {label}
      {qualifier && (
        <span
          className={clsx(
            "ml-1 rounded px-1 py-0.5 text-[0.65em] uppercase tracking-wider",
            qualifier === "authenticated"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-800/40 dark:text-emerald-200"
              : "bg-amber-100 text-amber-800 dark:bg-amber-800/40 dark:text-amber-200",
          )}
        >
          {qualifier}
        </span>
      )}
    </span>
  );
}
