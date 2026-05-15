import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { post } from "@/api/client";
import Card from "@/components/ui/Card";
import { InsufficientPermissions } from "@/components/ui/InsufficientPermissions";
import { useCanPerform } from "@/contexts/AuthContext";
import type { ReconcileJobDto } from "@/api/types";

const STEPS = ["Select source", "Configure comparison", "Review & run"] as const;

interface ReconcileFormState {
  sourceType: "jdbc" | "csv" | "json";
  sourceUrl: string;
  sourceUser: string;
  sourcePassword: string;
  table: string;
  txIdColumn: string;
  compareColumns: string;
  piiColumns: string;
  sinceIso: string;
  untilIso: string;
  timeColumn: string;
  timeToleranceSeconds: string;
}

const INITIAL: ReconcileFormState = {
  sourceType: "jdbc",
  sourceUrl: "",
  sourceUser: "",
  sourcePassword: "",
  table: "",
  txIdColumn: "tx_id",
  compareColumns: "",
  piiColumns: "",
  sinceIso: "",
  untilIso: "",
  timeColumn: "",
  timeToleranceSeconds: "1",
};

export default function Reconcile() {
  const canRun = useCanPerform("run_reconcile");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ReconcileFormState>(INITIAL);
  const navigate = useNavigate();

  const submit = useMutation({
    mutationFn: () =>
      post<ReconcileJobDto>("/reconcile", {
        sourceType: form.sourceType,
        sourceUrl: form.sourceUrl,
        sourceUser: form.sourceUser || null,
        sourcePassword: form.sourcePassword || null,
        table: form.table || null,
        txIdColumn: form.txIdColumn,
        compareColumns: form.compareColumns
          ? form.compareColumns.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        piiColumns: form.piiColumns
          ? form.piiColumns.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        sinceIso: form.sinceIso || null,
        untilIso: form.untilIso || null,
        timeColumn: form.timeColumn || null,
        timeToleranceSeconds: form.timeToleranceSeconds
          ? Number(form.timeToleranceSeconds)
          : null,
      }),
    onSuccess: (job) => navigate(`/reconcile/${job.jobId}`),
  });

  function update<K extends keyof ReconcileFormState>(k: K, v: ReconcileFormState[K]) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  if (!canRun) {
    return <InsufficientPermissions requiredRole="OPERATOR" operation="run_reconcile" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Reconcile</h1>

      <ol className="flex gap-1">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className={[
              "flex-1 rounded-md border px-3 py-2 text-sm",
              i === step
                ? "border-accent bg-accent-50 text-accent-700 dark:bg-accent/15 dark:text-accent-100"
                : "border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400",
            ].join(" ")}
          >
            <span className="font-mono text-xs">{i + 1}.</span> {s}
          </li>
        ))}
      </ol>

      <Card title={STEPS[step]}>
        {step === 0 && (
          <div className="space-y-3">
            <Field label="Source type">
              <select
                value={form.sourceType}
                onChange={(e) => update("sourceType", e.target.value as ReconcileFormState["sourceType"])}
                className={inputCls}
              >
                <option value="jdbc">PostgreSQL / JDBC</option>
                <option value="csv">CSV file</option>
                <option value="json">JSON Lines file</option>
              </select>
            </Field>
            <Field label={form.sourceType === "jdbc" ? "JDBC URL" : "File path"}>
              <input
                type="text"
                value={form.sourceUrl}
                onChange={(e) => update("sourceUrl", e.target.value)}
                placeholder={
                  form.sourceType === "jdbc"
                    ? "jdbc:postgresql://localhost:5432/audit"
                    : "/path/to/source.csv"
                }
                className={inputCls}
              />
            </Field>
            {form.sourceType === "jdbc" && (
              <>
                <Field label="JDBC user">
                  <input type="text" value={form.sourceUser}
                    onChange={(e) => update("sourceUser", e.target.value)} className={inputCls} />
                </Field>
                <Field label="JDBC password (held in browser memory only — not persisted)">
                  <input type="password" value={form.sourcePassword}
                    onChange={(e) => update("sourcePassword", e.target.value)} className={inputCls} />
                </Field>
                <Field label="Table">
                  <input type="text" value={form.table}
                    onChange={(e) => update("table", e.target.value)}
                    placeholder="public.payment_events" className={inputCls} />
                </Field>
              </>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <Field label="Tx-id column">
              <input type="text" value={form.txIdColumn}
                onChange={(e) => update("txIdColumn", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Compare columns (comma-separated CarveEvent.payload field names)">
              <input type="text" value={form.compareColumns}
                onChange={(e) => update("compareColumns", e.target.value)}
                placeholder="amount,currency,status,timestamp" className={inputCls} />
            </Field>
            <Field label="PII columns (comma-separated)">
              <input type="text" value={form.piiColumns}
                onChange={(e) => update("piiColumns", e.target.value)}
                placeholder="customer_email,ssn" className={inputCls} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Since (ISO 8601)">
                <input type="text" value={form.sinceIso}
                  onChange={(e) => update("sinceIso", e.target.value)}
                  placeholder="2026-05-01T00:00:00Z" className={inputCls} />
              </Field>
              <Field label="Until (ISO 8601)">
                <input type="text" value={form.untilIso}
                  onChange={(e) => update("untilIso", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Time tolerance (seconds)">
              <input type="number" value={form.timeToleranceSeconds}
                onChange={(e) => update("timeToleranceSeconds", e.target.value)} className={inputCls} />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-500">Review the configuration, then run reconcile.</p>
            <pre className="overflow-x-auto rounded-md bg-slate-50 p-4 font-mono text-xs dark:bg-slate-800">
              {JSON.stringify(
                {
                  ...form,
                  sourcePassword: form.sourcePassword ? "•••" : "",
                },
                null,
                2,
              )}
            </pre>
            {submit.isError && (
              <div className="rounded-md bg-rose-50 p-3 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                Submit failed: {(submit.error as Error)?.message}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-between">
          <button className="btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}>← Back</button>
          {step < STEPS.length - 1 ? (
            <button className="btn-primary" onClick={() => setStep((s) => s + 1)}>Next →</button>
          ) : (
            <button className="btn-primary" onClick={() => submit.mutate()}
              disabled={submit.isPending || !form.sourceUrl}>
              {submit.isPending ? "Submitting…" : "Run reconcile"}
            </button>
          )}
        </div>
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
