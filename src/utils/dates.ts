/**
 * Unified date-formatting helpers. Pick one of these three forms instead of
 * scattering `toISOString` / `toLocaleString` / `.slice(0,10)` across pages.
 *
 * - `fmtRelative` — "2 hours ago" (good for recent-activity / freshness signals)
 * - `fmtAbsolute` — "2026-05-23 03:45 UTC" (good for tables, audit-trail context)
 * - `fmtDate` — "2026-05-23" (good for coverage windows, day-precision)
 *
 * All three accept epoch-millis (chain HLCs, ReportJob timestamps) and parse
 * defensively : invalid inputs return "—" so the UI never shows "Invalid Date".
 */
import { formatDistanceToNow, format, isValid } from "date-fns";

const PLACEHOLDER = "—";

function toDate(input: number | string | Date | null | undefined): Date | null {
  if (input == null) return null;
  const d = input instanceof Date ? input : new Date(input);
  return isValid(d) ? d : null;
}

export function fmtRelative(input: number | string | Date | null | undefined): string {
  const d = toDate(input);
  return d ? formatDistanceToNow(d, { addSuffix: true }) : PLACEHOLDER;
}

export function fmtAbsolute(input: number | string | Date | null | undefined): string {
  const d = toDate(input);
  return d ? format(d, "yyyy-MM-dd HH:mm 'UTC'") : PLACEHOLDER;
}

export function fmtDate(input: number | string | Date | null | undefined): string {
  const d = toDate(input);
  return d ? format(d, "yyyy-MM-dd") : PLACEHOLDER;
}
