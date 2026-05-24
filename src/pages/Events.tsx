import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import type { EventSummaryDto, PageResultDto } from "@/api/types";
import { fmtRelative } from "@/utils/dates";
import Skeleton from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";
import PayloadFieldFilter, {
  type FieldQuery,
} from "@/components/events/PayloadFieldFilter";

// HTML datetime-local renders "YYYY-MM-DDTHH:mm" (no seconds, no TZ). Convert to/from epoch-millis
// for the API query. Empty string ⇄ undefined. Browser interprets the value as LOCAL time ; we
// convert via `new Date(...)` which uses the browser timezone — acceptable for filtering UX.
function toEpochMs(local: string): number | undefined {
  if (!local) return undefined;
  const t = new Date(local).getTime();
  return Number.isFinite(t) ? t : undefined;
}

export default function Events() {
  const [cursor, setCursor] = useState<string | undefined>();
  const [eventType, setEventType] = useState("");
  const [fromLocal, setFromLocal] = useState("");
  const [toLocal, setToLocal] = useState("");
  const [fieldQuery, setFieldQuery] = useState<FieldQuery | null>(null);

  const fromMs = toEpochMs(fromLocal);
  const toMs = toEpochMs(toLocal);

  // List query : the regular cursor/type/HLC-filtered listing. Disabled while a field-search is
  // active so the page swaps cleanly between the two modes.
  const events = useQuery({
    queryKey: ["events", "list", cursor, eventType, fromMs, toMs],
    queryFn: () =>
      get<PageResultDto<EventSummaryDto>>("/events", {
        cursor,
        limit: 50,
        type: eventType || undefined,
        from: fromMs,
        to: toMs,
      }),
    enabled: fieldQuery === null,
  });

  // Field-search query : hits /events/by-field which scans the payload-field side-index. Only
  // runs when the operator submits the form.
  const byField = useQuery({
    queryKey: ["events", "by-field", fieldQuery?.schemaHex, fieldQuery?.field, fieldQuery?.value],
    queryFn: () =>
      get<PageResultDto<EventSummaryDto>>("/events/by-field", {
        schema: fieldQuery!.schemaHex,
        field: fieldQuery!.field,
        value: fieldQuery!.value,
        limit: 50,
      }),
    enabled: fieldQuery !== null,
  });

  const activeQuery = fieldQuery !== null ? byField : events;

  const resetCursorOn = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setCursor(undefined);
    setter(e.target.value);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title-page font-bold">Events</h1>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-500">
            From
            <input
              type="datetime-local"
              value={fromLocal}
              onChange={resetCursorOn(setFromLocal)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-slate-500">
            To
            <input
              type="datetime-local"
              value={toLocal}
              onChange={resetCursorOn(setToLocal)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <input
            type="text"
            placeholder="Filter by event type…"
            value={eventType}
            onChange={resetCursorOn(setEventType)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      <PayloadFieldFilter
        active={fieldQuery}
        onSearch={(q) => {
          setFieldQuery(q);
          setCursor(undefined);
        }}
      />

      <Card>
        {activeQuery.isLoading && (
          <div className="space-y-2" aria-label="Loading events">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        )}
        {activeQuery.isError && (
          <ErrorState
            title="Couldn't load events"
            detail={
              activeQuery.error instanceof Error ? activeQuery.error.message : undefined
            }
            onRetry={() => activeQuery.refetch()}
          />
        )}
        {activeQuery.data && (
          <>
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
                {activeQuery.data.items.map((e) => (
                  <tr key={e.hash} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-2">
                      <Link to={`/events/${e.hash}`} className="text-accent hover:underline">
                        {e.seq}
                      </Link>
                    </td>
                    <td className="py-2">{e.eventType ?? "—"}</td>
                    <td className="py-2 text-slate-500">
                      {fmtRelative(e.hlc)}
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
            {activeQuery.data.items.length === 0 && (
              <p className="py-12 text-center text-sm text-slate-500">
                {fieldQuery
                  ? "No events match this field/value. The payload-field side-index is populated on event write (Phase D.2) ; existing events may need a backfill."
                  : "No events match."}
              </p>
            )}
            {activeQuery.data.items.length > 0 && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Showing {activeQuery.data.items.length} event
                  {activeQuery.data.items.length === 1 ? "" : "s"}
                  {fieldQuery
                    ? " — payload-field lookup"
                    : activeQuery.data.hasMore
                      ? " — more available, click Next to continue"
                      : " — end of chain"}
                </p>
                {!fieldQuery && activeQuery.data.hasMore && (
                  <button
                    className="btn-ghost"
                    onClick={() => setCursor(activeQuery.data!.nextCursor)}
                  >
                    Next page →
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
