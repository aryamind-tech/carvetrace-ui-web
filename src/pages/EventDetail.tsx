import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import type { EventDetailDto } from "@/api/types";

export default function EventDetail() {
  const { hash } = useParams<{ hash: string }>();
  const event = useQuery({
    queryKey: ["events", hash],
    queryFn: () => get<EventDetailDto>(`/events/${hash}`),
    enabled: !!hash,
  });

  if (event.isLoading) return <p className="text-sm text-slate-500">Loading…</p>;
  if (event.isError)
    return <p className="text-sm text-rose-600">Could not load event {hash}.</p>;
  if (!event.data) return null;
  const e = event.data;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/events" className="text-sm text-slate-500 hover:underline">
          ← All events
        </Link>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Event seq {e.seq}
        </h1>
        <p className="text-sm text-slate-500">{e.eventType ?? "no type"}</p>
      </div>

      <Card title="Identity">
        <dl className="space-y-2 text-sm">
          <Row label="Hash"><HashDisplay value={e.hash} truncate={20} /></Row>
          <Row label="Parent"><HashDisplay value={e.parentHash} truncate={20} /></Row>
          <Row label="HLC">{new Date(e.hlc).toISOString()} ({e.hlc})</Row>
          <Row label="Schema hash"><HashDisplay value={e.schemaHash} /></Row>
          <Row label="Producer key fingerprint">
            <HashDisplay value={e.producerKeyFingerprint} />
          </Row>
          <Row label="Signature (truncated)">
            <HashDisplay value={e.signature} truncate={16} />
          </Row>
        </dl>
      </Card>

      {e.intendedAfter.length > 0 && (
        <Card title="Intended after (causal links)">
          <ul className="space-y-1">
            {e.intendedAfter.map((h) => (
              <li key={h}>
                <Link to={`/events/${h}`}>
                  <HashDisplay value={h} truncate={20} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="Payload">
        {e.payloadHex ? (
          <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-slate-50 p-4 text-xs dark:bg-slate-800">
            {e.payloadHex}
          </pre>
        ) : (
          <p className="text-sm text-slate-500">No payload available.</p>
        )}
      </Card>

      <div className="flex gap-3">
        <Link to={`/prove-event?hash=${e.hash}`} className="btn-primary">
          Prove this event
        </Link>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <dt className="min-w-[180px] text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
