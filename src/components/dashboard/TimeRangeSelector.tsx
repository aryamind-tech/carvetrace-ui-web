import clsx from "clsx";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — 24h / 7d / 30d / 90d button row
 * controlling the dashboard's time window. The dashboard page maps the selected
 * preset to `(fromHlc, toHlc)` and passes them on every metrics query.
 *
 * v0.4 ships presets only ; custom range picker deferred (operator Q5 decision
 * "MVP per prompt Phase 5").
 */
export type TimeRangePreset = "24h" | "7d" | "30d" | "90d";

const PRESETS: Array<{ key: TimeRangePreset; label: string; windowMillis: number }> = [
  { key: "24h", label: "24h", windowMillis: 24 * 3_600_000 },
  { key: "7d", label: "7d", windowMillis: 7 * 24 * 3_600_000 },
  { key: "30d", label: "30d", windowMillis: 30 * 24 * 3_600_000 },
  { key: "90d", label: "90d", windowMillis: 90 * 24 * 3_600_000 },
];

export function presetWindow(preset: TimeRangePreset): { fromHlc: number; toHlc: number } {
  const now = Date.now();
  const p = PRESETS.find((x) => x.key === preset);
  return { fromHlc: now - (p?.windowMillis ?? PRESETS[2].windowMillis), toHlc: now };
}

interface Props {
  value: TimeRangePreset;
  onChange: (next: TimeRangePreset) => void;
}

export default function TimeRangeSelector({ value, onChange }: Props) {
  return (
    <div className="inline-flex rounded-md border border-edge-subtle bg-surface-muted p-0.5">
      {PRESETS.map((p) => (
        <button
          key={p.key}
          type="button"
          onClick={() => onChange(p.key)}
          aria-pressed={value === p.key}
          className={clsx(
            "min-w-[3rem] rounded-sm px-3 py-1 text-xs font-medium transition",
            value === p.key
              ? "bg-surface-elevated text-ink-primary shadow-sm"
              : "text-slate-500 hover:text-ink-primary",
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
