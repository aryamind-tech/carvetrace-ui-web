import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — generic donut chart.
 *
 * Drives both event-type distribution and decision-outcome distribution. The
 * dashboard wraps it twice with different inputs.
 */
interface Slice {
  label: string;
  value: number;
}

interface Props {
  data: Slice[];
  loading?: boolean;
  /** Footnote shown below the chart, eg. "from N decoded samples". */
  caveat?: string;
}

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

export default function DonutChart({ data, loading, caveat }: Props) {
  if (loading) {
    return <div className="h-64 animate-pulse rounded bg-surface-muted" />;
  }
  if (!data || data.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">No data.</p>;
  }
  return (
    <div data-testid="donut-chart">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius={48}
              outerRadius={80}
              paddingAngle={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {caveat && (
        <p className="mt-1 text-center text-[10px] italic text-slate-500">{caveat}</p>
      )}
    </div>
  );
}
