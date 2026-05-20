import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { post } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import ComplianceStatusBadge from "@/components/ui/ComplianceStatusBadge";
import ArticleVerdictCard from "@/components/ui/ArticleVerdictCard";
import type {
  Article12AuditRequestDto,
  Article12AuditResultDto,
} from "@/api/types";

const ALL_ARTICLES = ["12.1", "12.2a", "12.2b", "12.2c", "12.2d", "12.3", "12.4"];

const DEFAULT_FROM_MS = Date.now() - 30 * 24 * 60 * 60 * 1000;

/**
 * CARVETRACE.UI.PROD_GRADE_ESSENTIAL F3 — Article 12 audit on-demand.
 *
 * 3-step workflow : Configure → Run → Results. Result is a signed
 * Article12CoverageReport persisted server-side and downloadable.
 */
export default function CoverageReport() {
  const [fromIso, setFromIso] = useState(new Date(DEFAULT_FROM_MS).toISOString().slice(0, 16));
  const [toIso, setToIso] = useState(new Date().toISOString().slice(0, 16));
  const [selectedArticles, setSelectedArticles] = useState<string[]>(["all"]);
  const [format, setFormat] = useState<"pdf" | "html" | "md" | "json">("pdf");
  const [tsaAnchorNow, setTsaAnchorNow] = useState(false);

  const audit = useMutation<Article12AuditResultDto, Error, Article12AuditRequestDto>({
    mutationFn: (req) => post<Article12AuditResultDto>("/audits/article-12", req),
  });

  const toggleArticle = (a: string) => {
    if (a === "all") {
      setSelectedArticles(["all"]);
      return;
    }
    setSelectedArticles((prev) => {
      const filtered = prev.filter((x) => x !== "all" && x !== a);
      return prev.includes(a) ? filtered : [...filtered, a];
    });
  };

  const submit = () => {
    audit.mutate({
      fromHlc: Date.parse(fromIso),
      toHlc: Date.parse(toIso),
      articles: selectedArticles,
      format,
      tsaAnchorNow,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "AI Compliance", href: "/ai-decisions" },
          { label: "Article 12 audit" },
        ]}
        title="Run Article 12 audit"
        subtitle={
          <>
            Audits each Article 12 obligation over a period of your chain. The
            result is a signed <code className="code-chip">Article12CoverageReport</code>{" "}
            the regulator can verify offline.
          </>
        }
      />

      {/*
        CARVETRACE.V04.RICH_REPORTS Phase 7 — UI preview placeholder.
        Surfaces the v0.4 rich-report flags (privacy mode, sample size, sampling
        strategy) WITHOUT a new HTTP endpoint. The "Run audit" button below
        still hits the existing /api/v1/audits/article-12 endpoint which
        produces a proto-binary report WITHOUT rich layers (TD-010 in
        carvetrace/TECHNICAL_DEBT.md). Honest notice explains this.
      */}
      {!audit.data && <RichReportFlagsPreview />}

      {audit.data ? (
        <ResultsView result={audit.data} onReset={() => audit.reset()} />
      ) : (
        <Card title="Configure audit">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="text-xs text-slate-600 dark:text-slate-400">
              Period — from
              <input
                type="datetime-local"
                value={fromIso}
                onChange={(e) => setFromIso(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
            <label className="text-xs text-slate-600 dark:text-slate-400">
              Period — until
              <input
                type="datetime-local"
                value={toIso}
                onChange={(e) => setToIso(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
            <div className="md:col-span-2">
              <p className="mb-1 text-xs text-slate-600 dark:text-slate-400">Articles to audit</p>
              <div className="flex flex-wrap gap-2">
                <ArticleToggle
                  label="All"
                  active={selectedArticles.includes("all")}
                  onClick={() => toggleArticle("all")}
                />
                {ALL_ARTICLES.map((a) => (
                  <ArticleToggle
                    key={a}
                    label={`Article ${a}`}
                    active={selectedArticles.includes(a) || selectedArticles.includes("all")}
                    onClick={() => toggleArticle(a)}
                  />
                ))}
              </div>
            </div>
            <label className="text-xs text-slate-600 dark:text-slate-400">
              Output format
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as "pdf" | "html" | "md" | "json")}
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="pdf">PDF</option>
                <option value="html">HTML</option>
                <option value="md">Markdown</option>
                <option value="json">JSON</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={tsaAnchorNow}
                onChange={(e) => setTsaAnchorNow(e.target.checked)}
              />
              Anchor in real-time with TSA (RFC 3161)
              <span
                className="cursor-help text-slate-400"
                title="Embeds a fresh RFC 3161 timestamp token in the signed report. Adds ~500 ms latency."
              >
                ⓘ
              </span>
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={audit.isPending}
              className="btn-primary"
            >
              {audit.isPending ? "Running audit…" : "Run audit"}
            </button>
          </div>
          {audit.isError && (
            <p className="mt-3 rounded bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">
              Audit failed : {audit.error.message}
            </p>
          )}
        </Card>
      )}
    </div>
  );
}

/**
 * CARVETRACE.V04.RICH_REPORTS Phase 7 — preview placeholder card.
 *
 * Surfaces the v0.4 rich-report flags (--privacy-mode, --sample-size,
 * --sampling-strategy) in the UI so customers see what's available, but does
 * NOT submit them to any HTTP endpoint. The existing HTTP audit service
 * (AiEvidenceAuditService) emits proto-binary without rich layers — tracked
 * as TD-010 in carvetrace/TECHNICAL_DEBT.md ; full in-app generation arrives
 * in the dashboard release (Prompt 03).
 *
 * Today the rich flags work via the `coverage-report` CLI verb. The card
 * builds a copy-pasteable CLI command from the selected dropdown values so
 * the customer can run the rich-report path themselves.
 */
function RichReportFlagsPreview() {
  const [privacyMode, setPrivacyMode] = useState<"internal" | "auditor" | "regulator" | "public">(
    "internal",
  );
  const [sampleSize, setSampleSize] = useState(20);
  const [samplingStrategy, setSamplingStrategy] = useState<
    "most_recent" | "stratified" | "seeded_random"
  >("most_recent");
  const [cliFormat, setCliFormat] = useState<"pdf" | "html" | "markdown" | "json" | "xml">("pdf");

  const cliCommand = [
    "carvetrace coverage-report",
    "  --carve-data /var/carve/<producer>",
    "  --signing-key /etc/carvetrace/op.pem",
    "  --output /tmp/coverage-report." + (cliFormat === "markdown" ? "md" : cliFormat),
    `  --privacy-mode ${privacyMode}`,
    `  --sample-size ${sampleSize}`,
    `  --sampling-strategy ${samplingStrategy}`,
    `  --format ${cliFormat}`,
  ].join(" \\\n");

  return (
    <Card title="Rich-report flags (CLI preview)">
      <p className="mb-3 rounded bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <strong>v0.4 in-app preview</strong> — the rich-report flags (privacy mode,
        representative sample, sampling strategy) are available today via the{" "}
        <code className="code-chip">coverage-report</code> CLI verb. In-app generation
        of the full rich report arrives in the dashboard release. Use the configurator
        below to build a copy-pasteable CLI command.
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="text-xs text-slate-600 dark:text-slate-400">
          Privacy mode
          <select
            value={privacyMode}
            onChange={(e) =>
              setPrivacyMode(
                e.target.value as "internal" | "auditor" | "regulator" | "public",
              )
            }
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="internal">internal (default — self review)</option>
            <option value="auditor">auditor (NDA, re-pseudonymized)</option>
            <option value="regulator">regulator (authority inspection)</option>
            <option value="public">public (demo, free-text redacted)</option>
          </select>
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-400">
          Sample size
          <input
            type="number"
            min={1}
            max={200}
            value={sampleSize}
            onChange={(e) => setSampleSize(Math.max(1, Number(e.target.value)))}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-400">
          Sampling strategy
          <select
            value={samplingStrategy}
            onChange={(e) =>
              setSamplingStrategy(
                e.target.value as "most_recent" | "stratified" | "seeded_random",
              )
            }
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="most_recent">most recent</option>
            <option value="stratified">stratified by event type</option>
            <option value="seeded_random">seeded random (reproducible)</option>
          </select>
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-400">
          Format
          <select
            value={cliFormat}
            onChange={(e) =>
              setCliFormat(e.target.value as "pdf" | "html" | "markdown" | "json" | "xml")
            }
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="pdf">PDF</option>
            <option value="html">HTML</option>
            <option value="markdown">Markdown</option>
            <option value="json">JSON</option>
            <option value="xml">XML (signed envelope)</option>
          </select>
        </label>
      </div>
      <div className="mt-4">
        <p className="mb-1 text-xs text-slate-600 dark:text-slate-400">
          CLI command (copy and run)
        </p>
        <pre className="overflow-x-auto rounded bg-slate-100 px-3 py-2 font-mono text-xs dark:bg-slate-800">
          {cliCommand}
        </pre>
      </div>
    </Card>
  );
}

function ArticleToggle({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded border px-3 py-1 text-xs font-medium " +
        (active
          ? "border-accent bg-accent-50 text-accent-700 dark:bg-accent/15 dark:text-accent-100"
          : "border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400")
      }
    >
      {label}
    </button>
  );
}

function ResultsView({
  result,
  onReset,
}: {
  result: Article12AuditResultDto;
  onReset: () => void;
}) {
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">Overall verdict</p>
            <div className="mt-1 flex items-center gap-3">
              <ComplianceStatusBadge
                status={
                  result.overallStatus === "COVERED"
                    ? "COVERED"
                    : result.overallStatus === "PARTIAL"
                    ? "PARTIAL"
                    : "GAP"
                }
              />
              <h2 className="text-lg font-semibold">
                {result.articlesCovered}/{result.articlesTotal} articles covered
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Canonical hash : <code>{result.canonicalHash.slice(0, 32)}…</code>
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <a href={`/api/v1${result.downloadUrl}`} className="btn-primary">
              Download signed report
            </a>
            <button type="button" onClick={onReset} className="btn-ghost">
              Run another audit
            </button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {result.articleVerdicts.map((v) => (
          <ArticleVerdictCard key={v.articleReference} verdict={v} />
        ))}
      </div>
    </div>
  );
}
