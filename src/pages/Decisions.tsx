import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import HashDisplay from "@/components/ui/HashDisplay";
import TimeRangeSelector, {
  presetWindow,
  type TimeRangePreset,
} from "@/components/dashboard/TimeRangeSelector";
import type {
  DashboardRecentActivityDto,
  EventSummaryDto,
  PageResultDto,
} from "@/api/types";
import { formatDistanceToNow } from "date-fns";

/**
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — decisions drill-down page.
 *
 * Filterable list of AI decisions (inference-class events on the chain). Operator
 * Q5 decision : MVP scope — filter by time window + optional event-type substring ;
 * row click → existing {@code EventDetail} page (no separate DecisionDetail.tsx
 * since EventDetail already renders the full payload + spotlight-proof link, and
 * duplicating it would just be re-skinned chrome).
 *
 * Time window default mirrors the dashboard ({@code 7d}) so an operator drilling
 * from the dashboard "AI decisions" hero tile sees the same scope.
 */
export default function Decisions() {
  const [range, setRange] = useState<TimeRangePreset>("7d");
  const window = presetWindow(range);
  const [typeFilter, setTypeFilter] = useState("");

  // Source : /api/v1/events is the canonical event-list endpoint. The dashboard's
  // recent-activity endpoint caps at 100, so for this drill-down we go via the
  // paginated events endpoint and apply the type filter server-side.
  const events = useQuery({
    queryKey: ["decisions", "list", typeFilter],
    queryFn: () =>
      get<PageResultDto<EventSummaryDto>>("/events", {
        limit: 100,
        type: typeFilter || undefined,
      }),
  });

  // Cross-reference : show the dashboard-side recent feed as a sanity check
  // (helps the user notice if the events endpoint is stale vs the dashboard cache).
  const recent = useQuery({
    queryKey: ["dashboard", "recent-activity", "decisions-page"],
    queryFn: () =>
      get<DashboardRecentActivityDto>("/dashboard/recent-activity", { limit: 10 }),
    staleTime: 30_000,
  });

  // Client-side HLC filter — keeps the page snappy without a new backend endpoint.
  const filtered =
    events.data?.items.filter(
      (e) => e.hlc >= window.fromHlc && e.hlc <= window.toHlc,
    ) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Decisions"
        subtitle="AI decisions captured on the chain. Click a row to open the full event detail (payload, signatures, spotlight proof)."
        breadcrumbs={[{ label: "Dashboard", href: "/" }, { label: "Decisions" }]}
        actions={<TimeRangeSelector value={range} onChange={setRange} />}
      />

      <Card>
        <div className="mb-4 flex items-center gap-3">
          <label htmlFor="type-filter" className="text-xs font-medium text-slate-500">
            Filter by type
          </label>
          <input
            id="type-filter"
            type="text"
            placeholder="schema-hash prefix or event_type field…"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-slate-700 dark:bg-slate-900"
          />
          <span className="text-xs text-slate-500">
            {filtered.length} in window
          </span>
        </div>

        {events.isLoading && <p className="text-sm text-slate-500">Loading…</p>}
        {events.isError && (
          <p className="text-sm text-rose-600">Failed to load events.</p>
        )}
        {!events.isLoading && filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-slate-500">
            No events match. Try widening the time range or clearing the type filter.
          </p>
        )}
        {filtered.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="pb-2 font-medium">Seq</th>
                <th className="pb-2 font-medium">Type</th>
                <th className="pb-2 font-medium">When</th>
                <th className="pb-2 font-medium">Hash</th>
                <th className="pb-2 font-medium">Payload preview</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.hash} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-2">
                    <Link to={`/events/${e.hash}`} className="text-accent hover:underline">
                      {e.seq}
                    </Link>
                  </td>
                  <td className="py-2">{e.eventType || "—"}</td>
                  <td className="py-2 text-slate-500">
                    {formatDistanceToNow(new Date(e.hlc), { addSuffix: true })}
                  </td>
                  <td className="py-2">
                    <HashDisplay value={e.hash} />
                  </td>
                  <td className="max-w-md truncate py-2 font-mono text-xs text-slate-600 dark:text-slate-400">
                    {e.payloadPreview ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {recent.data?.events && recent.data.events.length > 0 && (
        <Card title="Latest activity (dashboard cache)">
          <ul className="space-y-1 text-xs">
            {recent.data.events.slice(0, 5).map((e) => (
              <li key={e.hash} className="flex items-center justify-between gap-2">
                <Link to={`/events/${e.hash}`} className="text-accent hover:underline">
                  seq {e.seq}
                </Link>
                <span className="text-slate-500">{e.eventType || "—"}</span>
                <span className="text-slate-500">
                  {formatDistanceToNow(new Date(e.hlc), { addSuffix: true })}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
