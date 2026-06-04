import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { get, post, api } from "@/api/client";
import Card from "@/components/ui/Card";
import VerdictBadge from "@/components/ui/VerdictBadge";
import { InsufficientPermissions } from "@/components/ui/InsufficientPermissions";
import { useCanPerform } from "@/contexts/AuthContext";
import { fmtAbsolute } from "@/utils/dates";

interface ReportJobDto {
  jobId: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  format: string;
  sizeBytes?: number;
  downloadUrl?: string;
  submittedAtEpochMs: number;
  completedAtEpochMs?: number;
  message?: string;
}

export default function Reports() {
  const canGenerate = useCanPerform("generate_report");
  const qc = useQueryClient();
  const [format, setFormat] = useState<"pdf" | "html" | "md" | "json">("pdf");
  const [from, setFrom] = useState("");
  const [until, setUntil] = useState("");
  const [includeA12, setA12] = useState(true);
  const [includeTsa, setTsa] = useState(true);
  const [previewJobId, setPreviewJobId] = useState<string | null>(null);
  const [previewBody, setPreviewBody] = useState<string | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);

  const history = useQuery<ReportJobDto[]>({
    queryKey: ["reports", "history"],
    queryFn: () => get<ReportJobDto[]>("/reports/history"),
    refetchInterval: 2_000,
  });

  const activeJob = useQuery<ReportJobDto>({
    queryKey: ["reports", previewJobId],
    queryFn: () => get<ReportJobDto>(`/reports/${previewJobId}`),
    enabled: !!previewJobId,
    refetchInterval: (q) => {
      const d = q.state.data as ReportJobDto | undefined;
      if (!d) return 1_000;
      return d.status === "COMPLETED" || d.status === "FAILED" ? false : 1_000;
    },
  });

  const submit = useMutation({
    mutationFn: () =>
      post<ReportJobDto>("/reports", {
        format,
        fromHlcIso: from || null,
        untilHlcIso: until || null,
        includeArticle12: includeA12,
        includeTsaAnchors: includeTsa,
        signed: true,
      }),
    onSuccess: (job) => {
      setPreviewJobId(job.jobId);
      setPreviewBody(null);
      setPreviewBlobUrl(null);
      qc.invalidateQueries({ queryKey: ["reports"] });
    },
  });

  useEffect(() => {
    if (activeJob.data?.status === "COMPLETED" && previewJobId) {
      api
        .get<ArrayBuffer>(`/reports/${previewJobId}/download`, { responseType: "arraybuffer" })
        .then((r) => {
          const bytes = new Uint8Array(r.data);
          if (format === "pdf") {
            const blob = new Blob([bytes], { type: "application/pdf" });
            setPreviewBlobUrl(URL.createObjectURL(blob));
            setPreviewBody(null);
          } else {
            setPreviewBlobUrl(null);
            setPreviewBody(new TextDecoder("utf-8").decode(bytes));
          }
        });
    }
    return () => {
      if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeJob.data?.status, previewJobId]);

  if (!canGenerate) {
    return <InsufficientPermissions requiredRole="OPERATOR" operation="generate_report" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-title-page font-bold">Reports</h1>

      <Card title="Generate a periodic audit report">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label="Format">
            <select value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className={inputCls}>
              <option value="pdf">PDF</option>
              <option value="html">HTML</option>
              <option value="md">Markdown</option>
              <option value="json">JSON</option>
            </select>
          </Field>
          <Field label="From (ISO 8601)">
            <input type="text" value={from} onChange={(e) => setFrom(e.target.value)}
              placeholder="2026-05-01T00:00:00Z" className={inputCls} />
          </Field>
          <Field label="Until (ISO 8601)">
            <input type="text" value={until} onChange={(e) => setUntil(e.target.value)} className={inputCls} />
          </Field>
          <div className="flex items-end gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={includeA12} onChange={(e) => setA12(e.target.checked)} />
              Capability-coverage mapping
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={includeTsa} onChange={(e) => setTsa(e.target.checked)} />
              Include TSA anchors
            </label>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button className="btn-primary" onClick={() => submit.mutate()} disabled={submit.isPending}>
            {submit.isPending ? "Submitting…" : "Generate report"}
          </button>
        </div>
      </Card>

      {previewJobId && activeJob.data && (
        <Card
          title="Preview"
          action={
            activeJob.data.downloadUrl ? (
              <a
                href={api.defaults.baseURL!.replace("/v1", "") + activeJob.data.downloadUrl.replace("/api", "")}
                className="text-xs text-accent hover:underline"
                download
              >
                Download
              </a>
            ) : null
          }
        >
          {activeJob.data.status !== "COMPLETED" && (
            <p className="text-sm text-slate-500">
              {activeJob.data.status}…{" "}
              {activeJob.data.message ? <span className="ml-1">{activeJob.data.message}</span> : null}
            </p>
          )}
          {previewBlobUrl && (
            <iframe
              title="report-pdf-preview"
              src={previewBlobUrl}
              className="h-[600px] w-full rounded-md border border-slate-200 dark:border-slate-800"
            />
          )}
          {previewBody && format === "html" && (
            <iframe
              title="report-html-preview"
              srcDoc={previewBody}
              sandbox=""
              className="h-[600px] w-full rounded-md border border-slate-200 dark:border-slate-800"
            />
          )}
          {previewBody && format === "md" && (
            <pre className="max-h-[600px] overflow-auto rounded-md bg-slate-50 p-4 text-xs whitespace-pre-wrap dark:bg-slate-800">
              {previewBody}
            </pre>
          )}
          {previewBody && format === "json" && (
            <pre className="max-h-[600px] overflow-auto rounded-md bg-slate-50 p-4 font-mono text-xs dark:bg-slate-800">
              {tryFormatJson(previewBody)}
            </pre>
          )}
        </Card>
      )}

      <Card title="History">
        {history.data?.length === 0 && <p className="text-sm text-slate-500">No reports yet.</p>}
        {history.data && history.data.length > 0 && (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="pb-2 font-medium">When</th>
                <th className="pb-2 font-medium">Format</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Size</th>
                <th className="pb-2 font-medium">Download</th>
              </tr>
            </thead>
            <tbody>
              {history.data.map((j) => (
                <tr key={j.jobId} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-2 text-slate-500">{fmtAbsolute(j.submittedAtEpochMs)}</td>
                  <td className="py-2">{j.format}</td>
                  <td className="py-2">
                    <VerdictBadge verdict={j.status === "COMPLETED" ? "VERIFIED" : j.status} />
                  </td>
                  <td className="py-2 text-slate-500">{j.sizeBytes ? `${j.sizeBytes} B` : "—"}</td>
                  <td className="py-2">
                    {j.downloadUrl ? (
                      <a
                        href={api.defaults.baseURL!.replace("/v1", "") + j.downloadUrl.replace("/api", "")}
                        className="text-accent hover:underline"
                        download
                      >
                        Download
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-slate-700 dark:bg-slate-900";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">{label}</span>
      {children}
    </label>
  );
}

function tryFormatJson(s: string): string {
  try {
    return JSON.stringify(JSON.parse(s), null, 2);
  } catch {
    return s;
  }
}
