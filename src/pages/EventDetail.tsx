import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import HashDisplay from "@/components/ui/HashDisplay";
import CryptoProofPanel from "@/components/ui/CryptoProofPanel";
import type { EventDetailDto } from "@/api/types";
import { fmtAbsolute } from "@/utils/dates";
import Skeleton from "@/components/ui/Skeleton";
import ErrorState from "@/components/ui/ErrorState";

export default function EventDetail() {
  const { hash } = useParams<{ hash: string }>();
  const [copied, setCopied] = useState(false);
  const event = useQuery({
    queryKey: ["events", hash],
    queryFn: () => get<EventDetailDto>(`/events/${hash}`),
    enabled: !!hash,
  });

  if (event.isLoading)
    return (
      <div className="space-y-4" aria-label="Loading event">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  if (event.isError)
    return (
      <ErrorState
        title={`Couldn't load event ${hash}`}
        detail={event.error instanceof Error ? event.error.message : undefined}
        onRetry={() => event.refetch()}
      />
    );
  if (!event.data) return null;
  const e = event.data;

  const copyHash = async () => {
    await navigator.clipboard.writeText(e.hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/events" className="text-sm text-slate-500 hover:underline">
          ← All events
        </Link>
        <h1 className="mt-1 text-title-page font-bold">
          Event seq {e.seq}
        </h1>
        <p className="text-sm text-slate-500">{e.eventType ?? "no type"}</p>
      </div>

      <Card title="Business data">
        <dl className="space-y-2 text-sm">
          <Row label="Event type">{e.eventType ?? "—"}</Row>
          <Row label="HLC">
            {fmtAbsolute(e.hlc)} ({e.hlc})
          </Row>
          <Row label="Schema hash">
            <HashDisplay value={e.schemaHash} />
          </Row>
        </dl>
      </Card>

      <CryptoProofPanel
        eventHash={e.hash}
        parentHash={e.parentHash}
        nextHash={e.nextHash}
        producerKeyFingerprint={e.producerKeyFingerprint}
        signature={e.signature}
        preAnchorUtc={e.preAnchorUtc}
        preAnchorHlc={e.preAnchorHlc}
        postAnchorUtc={e.postAnchorUtc}
        postAnchorHlc={e.postAnchorHlc}
        signatureValid={e.signatureValid}
        chainPositionValid={e.chainPositionValid}
      />

      {e.intendedAfter.length > 0 && (
        <Card title="Related events (causal links)">
          <ul className="space-y-1 text-sm">
            {e.intendedAfter.map((h) => (
              <li key={h}>
                <Link
                  to={`/events/${h}`}
                  className="text-accent hover:underline"
                >
                  <HashDisplay value={h} truncate={20} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="Payload">
        {e.payloadPreview ? (
          <>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-slate-50 p-4 text-xs dark:bg-slate-800">
              {e.payloadPreview}
            </pre>
            {e.payloadHex && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
                  Show raw bytes (hex)
                </summary>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-slate-100 p-4 text-xs dark:bg-slate-900">
                  {e.payloadHex}
                </pre>
              </details>
            )}
          </>
        ) : e.payloadHex ? (
          <>
            <p className="mb-3 text-xs text-slate-500">
              Payload schema unknown — showing raw bytes.
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-slate-50 p-4 text-xs dark:bg-slate-800">
              {e.payloadHex}
            </pre>
          </>
        ) : (
          <p className="text-sm text-slate-500">No payload available.</p>
        )}
      </Card>

      <Card title="Actions">
        <div className="flex flex-wrap gap-2">
          <Link to={`/prove-event?hash=${e.hash}`} className="btn-primary">
            Generate spotlight proof
          </Link>
          <button
            type="button"
            onClick={() => event.refetch()}
            className="btn-ghost"
          >
            Re-verify cryptographically
          </button>
          <button type="button" onClick={copyHash} className="btn-ghost">
            {copied ? "Copied!" : "Copy event hash"}
          </button>
          {e.parentHash && e.parentHash !== "0".repeat(64) && (
            <Link to={`/events/${e.parentHash}`} className="btn-ghost">
              ← Parent event
            </Link>
          )}
          {e.nextHash && (
            <Link to={`/events/${e.nextHash}`} className="btn-ghost">
              Next event →
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <dt className="min-w-[180px] text-slate-500 dark:text-slate-400">
        {label}
      </dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
