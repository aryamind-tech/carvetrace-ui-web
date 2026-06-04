import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { post } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import ComplianceStatusBadge from "@/components/ui/ComplianceStatusBadge";
import ArticleVerdictCard from "@/components/ui/ArticleVerdictCard";
import { capabilityLabelFor } from "@/components/ui/capabilityLabels";
import type {
  Article12AuditRequestDto,
  Article12AuditResultDto,
} from "@/api/types";

// CARVETRACE.FORGEABILITY Phase U2 (2026-06-04) — Article 14 added. Pre-U2 the toggle
// omitted 14 entirely and the shipped report's Article 14 section was always empty ;
// post-U2 the backend computer emits a binding-gated Article 14 verdict (delegated to
// Article14Audit) and the report builder populates frameworkMapping with the
// per-subsection evidence the renderer surfaces.
const ALL_ARTICLES = ["12.1", "12.2a", "12.2b", "12.2c", "12.2d", "12.3", "12.4", "14"];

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
  const [format, setFormat] = useState<"pdf" | "html" | "md" | "json" | "xml">("pdf");
  const [tsaAnchorNow, setTsaAnchorNow] = useState(false);

  const audit = useMutation<Article12AuditResultDto, Error, Article12AuditRequestDto>({
    mutationFn: (req) => post<Article12AuditResultDto>("/audits/ai-evidence", req),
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
          { label: "Evidence-coverage audit" },
        ]}
        title="Run evidence-coverage audit"
        subtitle={
          <>
            Audits each evidence-coverage capability over a period of your chain.
            The result is a signed coverage report the recipient can verify
            offline.
          </>
        }
      />

      {/*
        CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — TD-011 closure.
        Pre-closure (RICH_REPORTS Phase 7), the "Run audit" button hit an HTTP
        endpoint that produced verdict-only proto-bytes ; this card was an amber
        "use CLI for the rich layers" notice. Phase 3a backend (TD-010) refactored
        AiEvidenceAuditService so the HTTP audit now produces the SAME rich .pb
        as the CLI. The card is retained but reframed : in-app produces the rich
        report with sensible defaults ; the CLI block is for operators who want
        to customize the rich-report flags (different privacy mode, larger sample,
        non-default sampling strategy).
      */}
      {!audit.data && <RichReportCliCustomization />}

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
              <p className="mb-1 text-xs text-slate-600 dark:text-slate-400">Capabilities to audit</p>
              <div className="flex flex-wrap gap-2">
                <ArticleToggle
                  label="All"
                  active={selectedArticles.includes("all")}
                  onClick={() => toggleArticle("all")}
                />
                {ALL_ARTICLES.map((a) => (
                  <ArticleToggle
                    key={a}
                    label={capabilityLabelFor(a)}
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
                onChange={(e) =>
                  setFormat(e.target.value as "pdf" | "html" | "md" | "json" | "xml")
                }
                className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="pdf">PDF</option>
                <option value="html">HTML</option>
                <option value="md">Markdown</option>
                <option value="json">JSON</option>
                <option value="xml">XML (signed envelope)</option>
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
 * CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — CLI customization card (TD-011
 * closure rename of the former {@code RichReportFlagsPreview}).
 *
 * Post-Phase 3a, the in-app "Run audit" button produces a fully-rich signed
 * proto-binary (operationalSummary + representativeSample + privacy_mode +
 * honest-skip tsaCoverage). This card no longer says "use CLI for rich layers" ;
 * the in-app path is rich. The card is a CLI parity reference for operators who
 * need flags the in-app uses with defaults : custom privacy mode (auditor /
 * regulator / public), larger sample size, non-default sampling strategy. The
 * CLI block stays a copy-paste convenience.
 */
type CliFormat = "pdf" | "html" | "markdown" | "json" | "xml" | "bundle";
type BundleFormat = "pdf" | "json" | "xml" | "html" | "markdown";

function RichReportCliCustomization() {
  const [privacyMode, setPrivacyMode] = useState<"internal" | "auditor" | "regulator" | "public">(
    "internal",
  );
  const [sampleSize, setSampleSize] = useState(20);
  const [samplingStrategy, setSamplingStrategy] = useState<
    "most_recent" | "stratified" | "seeded_random"
  >("most_recent");
  const [cliFormat, setCliFormat] = useState<CliFormat>("pdf");
  const [bundleFormats, setBundleFormats] = useState<Set<BundleFormat>>(
    new Set(["pdf", "json", "xml"]),
  );

  const isBundle = cliFormat === "bundle";

  const outputPath = isBundle
    ? "/tmp/evidence-bundle.zip"
    : "/tmp/coverage-report." + (cliFormat === "markdown" ? "md" : cliFormat);

  const cliLines = [
    "carvetrace coverage-report",
    "  --carve-data /var/carve/<producer>",
    "  --signing-key /etc/carvetrace/op.pem",
    `  --output ${outputPath}`,
    `  --privacy-mode ${privacyMode}`,
    `  --sample-size ${sampleSize}`,
    `  --sampling-strategy ${samplingStrategy}`,
    `  --format ${cliFormat}`,
  ];
  if (isBundle) {
    const formats = Array.from(bundleFormats).sort().join(",");
    if (formats.length > 0) cliLines.push(`  --bundle-formats ${formats}`);
  }
  const cliCommand = cliLines.join(" \\\n");

  const toggleBundleFormat = (fmt: BundleFormat) => {
    setBundleFormats((prev) => {
      const next = new Set(prev);
      if (next.has(fmt)) next.delete(fmt);
      else next.add(fmt);
      return next;
    });
  };

  return (
    <Card title="CLI customization (advanced)">
      <p className="mb-3 rounded bg-sky-50 px-3 py-2 text-xs text-sky-800 dark:bg-sky-950 dark:text-sky-200">
        The in-app button below produces a fully-signed rich report (operational
        summary, representative sample, privacy mode) with defaults :
        <code className="code-chip">internal</code> privacy,
        <code className="code-chip">most_recent</code> sampling, 20-event sample.
        Use this card to build a CLI command if you need non-default flags — e.g.
        auditor-mode privacy for a regulator-bound report or a larger sample for
        statistically tighter coverage estimates.
      </p>
      {isBundle && (
        <p
          className="mb-3 rounded bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200"
          data-testid="bundle-cli-only-notice"
        >
          <strong>Bundle (ZIP) is CLI-only in v0.4.</strong> The in-app
          <em> Run audit</em> button below still produces a single-format proto,
          not a bundle. Run the command below to generate the evidence ZIP
          (signed manifest, multi-format reports, raw signed events, verification
          kit). Raw events inside the bundle are exported in <em>internal</em>
          privacy mode only ; auditor/regulator/public are refused in v0.4
          (TD-012). External-auditor verification requires uploading the verifier
          jar to the public GH Release (operator action — see
          SHIP_BUNDLE_EXPORT.md).
        </p>
      )}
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
            onChange={(e) => setCliFormat(e.target.value as CliFormat)}
            className="mt-1 w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="pdf">PDF</option>
            <option value="html">HTML</option>
            <option value="markdown">Markdown</option>
            <option value="json">JSON</option>
            <option value="xml">XML (signed envelope)</option>
            <option value="bundle">Bundle (ZIP — multi-format + raw events)</option>
          </select>
        </label>
      </div>
      {isBundle && (
        <fieldset
          className="mt-4 rounded border border-slate-200 p-3 dark:border-slate-700"
          data-testid="bundle-formats-group"
        >
          <legend className="px-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            Bundle formats (rendered reports to include inside the ZIP)
          </legend>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
            {(["pdf", "json", "xml", "html", "markdown"] as BundleFormat[]).map((fmt) => (
              <label
                key={fmt}
                className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400"
              >
                <input
                  type="checkbox"
                  checked={bundleFormats.has(fmt)}
                  onChange={() => toggleBundleFormat(fmt)}
                  aria-label={"bundle-format-" + fmt}
                />
                {fmt.toUpperCase()}
              </label>
            ))}
          </div>
          <p className="mt-2 text-[10px] italic text-slate-500">
            Proto-binary is always included as the canonical machine-readable record.
            Defaults : PDF + JSON + XML matches the standard auditor handoff.
          </p>
        </fieldset>
      )}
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
                    ? "VERIFIED"
                    : result.overallStatus === "PARTIAL"
                    ? "PARTIAL"
                    : "GAP"
                }
              />
              <h2 className="text-lg font-semibold">
                {result.articlesCovered}/{result.articlesTotal} capabilities verified
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Canonical hash : <code>{result.canonicalHash.slice(0, 32)}…</code>
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <a href={result.downloadUrl} className="btn-primary">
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
