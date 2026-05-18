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

const STYLES: Record<Status, { bg: string; fg: string; ring: string }> = {
  covered: {
    bg: "bg-semantic-covered-bg",
    fg: "text-semantic-covered-fg",
    ring: "ring-semantic-covered-fg/20",
  },
  gap: {
    bg: "bg-semantic-gap-bg",
    fg: "text-semantic-gap-fg",
    ring: "ring-semantic-gap-fg/20",
  },
  pending: {
    bg: "bg-semantic-pending-bg",
    fg: "text-semantic-pending-fg",
    ring: "ring-semantic-pending-fg/20",
  },
  failed: {
    bg: "bg-semantic-failed-bg",
    fg: "text-semantic-failed-fg",
    ring: "ring-semantic-failed-fg/20",
  },
  verified: {
    bg: "bg-semantic-verified-bg",
    fg: "text-semantic-verified-fg",
    ring: "ring-semantic-verified-fg/20",
  },
  "pending-bitcoin": {
    bg: "bg-semantic-pending-bg",
    fg: "text-semantic-pending-fg",
    ring: "ring-semantic-pending-fg/20",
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
        "inline-flex items-center gap-1.5 rounded font-mono font-semibold uppercase tracking-wider-uppercase",
        "ring-1 ring-inset",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]",
        s.bg,
        s.fg,
        s.ring,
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
