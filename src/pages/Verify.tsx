import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import VerdictBadge from "@/components/ui/VerdictBadge";
import { Upload } from "lucide-react";
import type { VerifyResultDto } from "@/api/types";

export default function Verify() {
  const [drag, setDrag] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const verify = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post<VerifyResultDto>("/verify", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return r.data;
    },
  });

  function handleFile(f: File) {
    verify.mutate(f);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Verify" }]}
        title="Verify external file"
        subtitle="Drop a signed CarveTrace artefact — verification runs locally with no external trust. Verdicts include OpenTimestamps Bitcoin-upgrade status when applicable."
      />

      <Card>
        <label
          onDragEnter={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
          className={[
            "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed py-10 transition-colors",
            drag
              ? "border-accent bg-accent-50 dark:bg-accent/10"
              : "border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-900",
          ].join(" ")}
        >
          <Upload size={28} className="text-icon-info" strokeWidth={1.5} />
          <strong className="mt-2 text-title-card font-semibold">Drop a CarveTrace artefact</strong>
          <p className="text-body-sm text-slate-500">
            {/* CARVETRACE.FORGEABILITY Phase U5 (2026-06-04) — .ctp removed from the
                hint. The legacy .ctp witness format was retired 2026-05-21 ; the WASM
                verifier explicitly disowns it (verify-wasm/web/main.js:113-120). The
                server /verify endpoint still parses .ctp opaquely but this surface
                presents itself as the "CarveTrace artefact" verify path — mixing the
                two would confuse a prospect. Drop .ctp from the picker and the hint. */}
            PDF / HTML / Markdown / JSON — verification runs entirely on the local server.
          </p>
          <button
            type="button"
            className="btn-primary mt-4"
            onClick={() => fileInput.current?.click()}
          >
            Or choose a file
          </button>
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            accept=".pdf,.html,.md,.json,application/octet-stream"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </label>
      </Card>

      {verify.isPending && (
        <Card>
          <p className="text-sm text-slate-500">Running verification…</p>
        </Card>
      )}

      {verify.isError && (
        <Card>
          <p className="text-sm text-rose-600">Verification request failed.</p>
        </Card>
      )}

      {verify.data && (
        <Card title="Result">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <VerdictBadge verdict={verify.data.result} size="lg" />
              <span className="text-xs text-slate-500">
                {verify.data.filename} ({verify.data.format})
              </span>
            </div>
            <dl className="space-y-1 text-sm">
              {Object.entries(verify.data.checks).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-slate-100 py-1 last:border-0 dark:border-slate-800">
                  <dt className="capitalize">{k.replace(/_/g, " ")}</dt>
                  <dd>
                    <VerdictBadge verdict={v === "PASS" ? "VERIFIED" : v === "FAIL" ? "FAILED" : v} />
                  </dd>
                </div>
              ))}
            </dl>
            {verify.data.failure && (
              <div className="rounded-md bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                <strong>First failure attribution.</strong>{" "}
                Check <code className="font-mono">{verify.data.failure.check}</code> failed
                at <code className="font-mono">{verify.data.failure.attribution}</code>:{" "}
                {verify.data.failure.reason}
              </div>
            )}
            {verify.data.warnings && verify.data.warnings.length > 0 && (
              <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                <strong>Warnings.</strong>
                <ul className="ml-4 list-disc">
                  {verify.data.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
