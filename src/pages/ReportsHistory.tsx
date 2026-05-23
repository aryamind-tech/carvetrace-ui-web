import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import HashDisplay from "@/components/ui/HashDisplay";
import CryptoProofPanel from "@/components/ui/CryptoProofPanel";
import type { ReportJobDto } from "@/api/types";
import { fmtAbsolute } from "@/utils/dates";

/**
 * CARVETRACE.UI.PROD_GRADE_ESSENTIAL F2 — Report search & history.
 *
 * Lists every report the embedded Spring Boot server has tracked (in-memory
 * jobs + on-disk reportsDir + chain-tracked ReportEmittedEvent when wired).
 * Provides filters (type, date range, free-text on job/canonical hash)
 * and a slide-over detail panel with CryptoProofPanel.
 */
export default function ReportsHistory() {
  const [filterType, setFilterType] = useState<string>("all");
  const [filterFromIso, setFilterFromIso] = useState<string>("");
  const [filterToIso, setFilterToIso] = useState<string>("");
  const [filterText, setFilterText] = useState<string>("");
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const history = useQuery<ReportJobDto[]>({
    queryKey: ["reports", "history"],
    queryFn: () => get<ReportJobDto[]>("/reports/history"),
    refetchInterval: 5_000,
  });

  const fromMs = filterFromIso ? Date.parse(filterFromIso) : 0;
  const toMs = filterToIso ? Date.parse(filterToIso) : Number.MAX_SAFE_INTEGER;

  const filtered = useMemo(() => {
    const all = history.data ?? [];
    return all.filter((j) => {
      if (filterType !== "all" && (j.format ?? "").toLowerCase() !== filterType) {
        // type heuristic from format until ReportEmittedEvent indexes give us the canonical type
        if (filterType !== "any") return false;
      }
      if (j.submittedAtEpochMs < fromMs) return false;
      if (j.submittedAtEpochMs > toMs) return false;
      if (
        filterText.length > 0 &&
        !j.jobId.toLowerCase().includes(filterText.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [history.data, filterType, fromMs, toMs, filterText]);

  const selected = filtered.find((j) => j.jobId === selectedJobId);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Reports", href: "/reports" },
          { label: "History" },
        ]}
        title="Reports history"
        subtitle="Search and re-verify every report the server has tracked."
        actions={
          <Link to="/reports" className="btn-primary">
            Generate new report
          </Link>
        }
      />

      <Card title="Filters">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <label className="text-xs text-slate-600 dark:text-slate-400">
            Format
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="all">All formats</option>
              <option value="pdf">PDF</option>
              <option value="html">HTML</option>
              <option value="md">Markdown</option>
              <option value="json">JSON</option>
            </select>
          </label>
          <label className="text-xs text-slate-600 dark:text-slate-400">
            From
            <input
              type="datetime-local"
              value={filterFromIso}
              onChange={(e) => setFilterFromIso(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
          <label className="text-xs text-slate-600 dark:text-slate-400">
            Until
            <input
              type="datetime-local"
              value={filterToIso}
              onChange={(e) => setFilterToIso(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
          <label className="text-xs text-slate-600 dark:text-slate-400">
            Job ID contains
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="abc123…"
              className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
        </div>
      </Card>

      <Card
        title={`Results (${filtered.length}${
          history.data && filtered.length !== history.data.length
            ? ` of ${history.data.length}`
            : ""
        })`}
      >
        {history.isLoading && <p className="text-sm text-slate-500">Loading…</p>}
        {history.data && filtered.length === 0 && (
          <p className="text-sm text-slate-500">
            No reports match the current filters. Try widening the date range or generating a
            new report.
          </p>
        )}
        {filtered.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="pb-2 font-medium">Format</th>
                <th className="pb-2 font-medium">Submitted</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Size</th>
                <th className="pb-2 font-medium">Job ID</th>
                <th className="pb-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((j) => (
                <tr
                  key={j.jobId}
                  className="cursor-pointer border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                  onClick={() => setSelectedJobId(j.jobId)}
                >
                  <td className="py-2">
                    <FormatBadge format={j.format} />
                  </td>
                  <td className="py-2 text-xs text-slate-500">
                    {fmtAbsolute(j.submittedAtEpochMs)}
                  </td>
                  <td className="py-2">
                    <StatusBadge status={j.status} />
                  </td>
                  <td className="py-2 text-xs text-slate-500">
                    {j.sizeBytes ? `${(j.sizeBytes / 1024).toFixed(1)} KiB` : "—"}
                  </td>
                  <td className="py-2">
                    <HashDisplay value={j.jobId} truncate={12} />
                  </td>
                  <td className="py-2 text-right">
                    <a
                      href={`/api/v1${j.downloadUrl}`}
                      className="text-xs text-accent hover:underline"
                      onClick={(ev) => ev.stopPropagation()}
                    >
                      Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {selected && (
        <Card title={`Detail — ${selected.jobId.slice(0, 16)}…`}>
          <CryptoProofPanel
            eventHash={selected.jobId}
            title="Report attestation"
          />
          <div className="mt-4 flex gap-2">
            <a
              href={`/api/v1${selected.downloadUrl}`}
              className="btn-primary"
            >
              Download {selected.format?.toUpperCase()}
            </a>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setSelectedJobId(null)}
            >
              Close
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}

function FormatBadge({ format }: { format?: string }) {
  const f = (format ?? "json").toLowerCase();
  const cls =
    f === "pdf"
      ? "bg-rose-100 text-rose-700"
      : f === "html"
      ? "bg-amber-100 text-amber-700"
      : f === "md" || f === "markdown"
      ? "bg-blue-100 text-blue-700"
      : "bg-slate-100 text-slate-700";
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${cls}`}>
      {f.toUpperCase()}
    </span>
  );
}

function StatusBadge({ status }: { status: ReportJobDto["status"] }) {
  const cls =
    status === "COMPLETED"
      ? "bg-emerald-100 text-emerald-700"
      : status === "FAILED"
      ? "bg-rose-100 text-rose-700"
      : "bg-slate-100 text-slate-700";
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-medium ${cls}`}>{status}</span>
  );
}
