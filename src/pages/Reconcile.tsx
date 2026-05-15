export default function Reconcile() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Reconcile</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <p>
          Reconcile wizard with live progress against a JDBC, CSV, or JSON source.
        </p>
        <p className="mt-3 text-xs text-slate-500">
          UI shell scaffolded in v0.2.2. Full interactive flow scheduled for v0.2.3 (this page is
          intentionally a stub; the underlying REST endpoint may still be available — see{" "}
          <code className="font-mono">carvetrace/docs/web-ui-api.md</code> for the catalogue).
        </p>
      </div>
    </div>
  );
}
