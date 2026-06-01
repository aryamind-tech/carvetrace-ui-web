import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type { DashboardEventsOverTimeDto } from "@/api/types";
import { fmtAbsolute } from "@/utils/dates";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — events-per-time-bucket chart.
 *
 * Stacked line by event_type (schema_hash). To keep the legend readable we collapse
 * everything past the top 4 event types into an "other" series — the full breakdown
 * stays available in the per-bucket tooltip.
 */
interface Props {
  data: DashboardEventsOverTimeDto | undefined;
  loading?: boolean;
}

const SERIES_COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // rose
  "#8b5cf6", // violet — used for "other"
];

function topEventTypes(data: DashboardEventsOverTimeDto, k: number): string[] {
  const totals = new Map<string, number>();
  for (const b of data.buckets) {
    for (const [t, c] of Object.entries(b.countsByEventType)) {
      totals.set(t, (totals.get(t) ?? 0) + c);
    }
  }
  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([t]) => t);
}

export default function TimeSeriesChart({ data, loading }: Props) {
  if (loading) {
    return <div className="h-64 animate-pulse rounded bg-surface-muted" />;
  }
  if (!data || data.buckets.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        No events in the selected window.
      </p>
    );
  }
  const topTypes = topEventTypes(data, 4);
  const rows = data.buckets.map((b) => {
    const row: Record<string, number | string> = { bucket: b.bucketStartHlc };
    let otherTotal = 0;
    for (const [t, c] of Object.entries(b.countsByEventType)) {
      if (topTypes.includes(t)) row[shortenType(t)] = c;
      else otherTotal += c;
    }
    if (otherTotal > 0) row["other"] = otherTotal;
    return row;
  });

  const tickFormatter = (v: number) => {
    const d = new Date(v);
    return data.bucketSpec === "hour"
      ? `${d.getUTCHours().toString().padStart(2, "0")}:00`
      : `${(d.getUTCMonth() + 1).toString().padStart(2, "0")}/${d
          .getUTCDate()
          .toString()
          .padStart(2, "0")}`;
  };

  const seriesKeys = [
    ...topTypes.map(shortenType),
    ...(rows.some((r) => r["other"]) ? ["other"] : []),
  ];

  return (
    <div className="h-64 w-full" data-testid="time-series-chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
          <XAxis
            dataKey="bucket"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={tickFormatter}
            scale="time"
            stroke="#94a3b8"
            tick={{ fontSize: 11 }}
          />
          <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip
            labelFormatter={(label) => fmtAbsolute(label as number)}
            contentStyle={{ fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {seriesKeys.map((k, i) => (
            <Line
              key={k}
              type="monotone"
              dataKey={k}
              stroke={SERIES_COLORS[i % SERIES_COLORS.length]}
              dot={false}
              strokeWidth={2}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function shortenType(typeHash: string): string {
  // Only truncate when the value is a clearly-hex schema_hash (the classifier-unified
  // path emits readable labels like "ai.inference" / "ai.oversight" — keep those whole).
  if (typeHash.length === 64 && /^[0-9a-f]+$/i.test(typeHash)) {
    return typeHash.slice(0, 8) + "…";
  }
  return typeHash || "untyped";
}
