import clsx from "clsx";

export type Status =
  | "covered"
  | "gap"
  | "pending"
  | "failed"
  | "verified"
  | "pending-bitcoin";

interface Props {
  status: Status;
  size?: "sm" | "md";
  withDot?: boolean;
  /** Optional label override. Defaults to the canonical UPPERCASE status. */
  label?: string;
  className?: string;
}

// CARVETRACE.UI.DEPTH_AND_FINISH — badge contrast bump.
// Switched from the soft semantic-{covered,gap,...}-bg/fg tokens to the
// Tailwind palette bg-{colour}-100 + text-{colour}-900 + border-{colour}-300.
// The result : badges read as confidently classified without going neon.
// Border replaces the previous inset ring so badges hold their edge against
// the new layered card shadows.
const STYLES: Record<Status, { bg: string; fg: string; border: string }> = {
  covered: {
    bg: "bg-emerald-100",
    fg: "text-emerald-900",
    border: "border-emerald-300",
  },
  gap: {
    bg: "bg-amber-100",
    fg: "text-amber-900",
    border: "border-amber-300",
  },
  pending: {
    bg: "bg-blue-100",
    fg: "text-blue-900",
    border: "border-blue-300",
  },
  failed: {
    bg: "bg-red-100",
    fg: "text-red-900",
    border: "border-red-300",
  },
  verified: {
    bg: "bg-violet-100",
    fg: "text-violet-900",
    border: "border-violet-300",
  },
  "pending-bitcoin": {
    bg: "bg-blue-100",
    fg: "text-blue-900",
    border: "border-blue-300",
  },
};

const LABELS: Record<Status, string> = {
  covered: "COVERED",
  gap: "GAP",
  pending: "PENDING",
  failed: "FAILED",
  verified: "VERIFIED",
  "pending-bitcoin": "PENDING_BTC",
};

const DOT_COLOR: Record<Status, string> = {
  covered: "bg-semantic-covered-fg",
  gap: "bg-semantic-gap-fg",
  pending: "bg-semantic-pending-fg",
  failed: "bg-semantic-failed-fg",
  verified: "bg-semantic-verified-fg",
  "pending-bitcoin": "bg-semantic-pending-fg",
};

/**
 * CARVETRACE.UI.PREMIUM_POLISH Phase 4 — semantic status badge.
 *
 * Mono uppercase data-shaped badge with optional leading dot indicator.
 * Used in compliance hub status cards, report tables, verify results,
 * event detail crypto-proof panel.
 */
export default function StatusBadge({
  status,
  size = "sm",
  withDot,
  label,
  className,
}: Props) {
  const s = STYLES[status];
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded border font-mono font-semibold uppercase tracking-wider-uppercase",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]",
        s.bg,
        s.fg,
        s.border,
        className,
      )}
    >
      {withDot && (
        <span
          aria-hidden="true"
          className={clsx("h-1.5 w-1.5 rounded-full", DOT_COLOR[status])}
        />
      )}
      {label ?? LABELS[status]}
    </span>
  );
}
