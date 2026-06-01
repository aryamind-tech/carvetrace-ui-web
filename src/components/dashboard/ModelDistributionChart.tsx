import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { DashboardModelDistributionDto } from "@/api/types";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — top-models horizontal bar chart.
 */
interface Props {
  data: DashboardModelDistributionDto | undefined;
  loading?: boolean;
}

export default function ModelDistributionChart({ data, loading }: Props) {
  if (loading) {
    return <div className="h-56 animate-pulse rounded bg-surface-muted" />;
  }
  if (!data || data.models.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        No model identifiers in the decoded sample.
      </p>
    );
  }
  const rows = [...data.models]
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((m) => {
      // AiInferenceEventDecoder fills Actor.version with the hex of model_version_hash (a
      // 64-char hex string) when there's no semver — readable in a tooltip, illegible as
      // a Y-axis label. Strip it from the visible name ; keep modelId clean.
      const versionSuffix =
        m.modelVersion && !isHexHash(m.modelVersion) ? "@" + m.modelVersion : "";
      const displayName = m.modelId || "(unspecified)";
      return { name: `${displayName}${versionSuffix}`, count: m.count };
    });
  return (
    <div data-testid="model-distribution-chart">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
          >
            <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
            <XAxis type="number" stroke="#94a3b8" tick={{ fontSize: 11 }} allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              stroke="#94a3b8"
              tick={{ fontSize: 11 }}
              width={120}
            />
            <Tooltip contentStyle={{ fontSize: 12 }} />
            <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-center text-[10px] italic text-slate-500">
        from {data.sampleSize} decoded samples (sample-biased)
      </p>
    </div>
  );
}

function isHexHash(s: string): boolean {
  return s.length === 64 && /^[0-9a-f]+$/i.test(s);
}
