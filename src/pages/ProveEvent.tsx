import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { post, api } from "@/api/client";
import Card from "@/components/ui/Card";
import { InsufficientPermissions } from "@/components/ui/InsufficientPermissions";
import { useCanPerform } from "@/contexts/AuthContext";

interface SpotlightProofDto {
  jobId: string;
  status: string;
  eventHash?: string;
  txId?: string;
  format: string;
  sizeBytes?: number;
  downloadUrl?: string;
  message?: string;
}

export default function ProveEvent() {
  const canGenerate = useCanPerform("generate_spotlight");
  const [searchParams] = useSearchParams();
  const initialHash = searchParams.get("hash") ?? "";
  const navigate = useNavigate();
  const [subject, setSubject] = useState(initialHash);
  const [mode, setMode] = useState<"hash" | "txId">(initialHash ? "hash" : "txId");
  const [format, setFormat] = useState<"pdf" | "json">("pdf");

  const submit = useMutation({
    mutationFn: () =>
      post<SpotlightProofDto>("/prove-event", { [mode]: subject, format }),
  });

  if (!canGenerate) {
    return (
      <InsufficientPermissions requiredRole="OPERATOR" operation="generate_spotlight" />
    );
  }

  async function verifyThisProof() {
    if (!submit.data?.downloadUrl) return;
    const r = await api.get<ArrayBuffer>(
      submit.data.downloadUrl.replace("/api/v1", ""),
      { responseType: "arraybuffer" },
    );
    const file = new File([new Uint8Array(r.data)], `spotlight-${submit.data.jobId}.${submit.data.format}`);
    const fd = new FormData();
    fd.append("file", file);
    await api.post("/verify", fd, { headers: { "Content-Type": "multipart/form-data" } });
    navigate("/verify");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Prove event</h1>

      <Card title="Generate a single-event spotlight proof">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Lookup by</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as "hash" | "txId")}
              className={inputCls}
            >
              <option value="hash">Event hash</option>
              <option value="txId">Transaction ID</option>
            </select>
          </div>
          <div className="md:col-span-7">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {mode === "hash" ? "64-hex-char event hash" : "Application-side tx-id"}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={mode === "hash" ? "abc123…" : "tx-12345"}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as "pdf" | "json")}
              className={inputCls}
            >
              <option value="pdf">PDF</option>
              <option value="json">JSON</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            className="btn-primary"
            onClick={() => submit.mutate()}
            disabled={submit.isPending || !subject}
          >
            {submit.isPending ? "Generating…" : "Generate proof"}
          </button>
        </div>
      </Card>

      {submit.data && (
        <Card title="Result">
          <dl className="space-y-2 text-sm">
            <Row label="Job">{submit.data.jobId}</Row>
            <Row label="Status">{submit.data.status}</Row>
            {submit.data.eventHash && <Row label="Event hash"><code className="font-mono">{submit.data.eventHash}</code></Row>}
            {submit.data.txId && <Row label="Transaction ID">{submit.data.txId}</Row>}
            <Row label="Format">{submit.data.format}</Row>
            {submit.data.sizeBytes !== undefined && <Row label="Size">{submit.data.sizeBytes} B</Row>}
          </dl>
          {submit.data.message && (
            <p className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
              {submit.data.message}
            </p>
          )}
          {submit.data.downloadUrl && (
            <div className="mt-4 flex gap-3">
              <a
                href={api.defaults.baseURL!.replace("/v1", "") + submit.data.downloadUrl.replace("/api", "")}
                className="btn-primary"
                download
              >
                Download proof
              </a>
              <button className="btn-ghost" onClick={verifyThisProof}>
                Verify this proof
              </button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

const inputCls =
  "w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent dark:border-slate-700 dark:bg-slate-900";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
