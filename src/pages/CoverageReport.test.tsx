import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CoverageReport from "./CoverageReport";
import * as apiClient from "@/api/client";

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={qc}>
        <CoverageReport />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("CoverageReport F3", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders the configure form", () => {
    renderPage();
    expect(screen.getByText(/Run evidence-coverage audit/i)).toBeInTheDocument();
    expect(screen.getByText(/Configure audit/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Output format/i)).toBeInTheDocument();
  });

  // CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — TD-011 closure : Phase 7's
  // amber "use CLI for rich layers" notice is gone. The card is reframed as
  // "CLI customization (advanced)" because the in-app Run audit now produces
  // a fully-rich report (TD-010 closed in Phase 3a). The CLI block remains as
  // a copy-paste convenience for operators wanting non-default flags.
  it("renders the CLI customization card with the post-TD-011 framing", () => {
    renderPage();
    expect(screen.getByText(/CLI customization \(advanced\)/i)).toBeInTheDocument();
    // The new notice is informational (sky tone), not amber "use CLI" — the
    // in-app Run button produces rich today.
    expect(screen.getByText(/fully-signed rich report/i)).toBeInTheDocument();
    // The Phase 7 amber notice text must NOT appear anymore.
    expect(screen.queryByText(/v0\.4 in-app preview/i)).toBeNull();
    // Dropdowns still surface the v0.4 rich flags for the CLI command builder.
    expect(screen.getByLabelText(/Privacy mode/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Sample size/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Sampling strategy/i)).toBeInTheDocument();
    expect(screen.getByText(/carvetrace coverage-report/i)).toBeInTheDocument();
    expect(screen.getByText(/--privacy-mode internal/i)).toBeInTheDocument();
    expect(screen.getByText(/--sampling-strategy most_recent/i)).toBeInTheDocument();
  });

  it("CLI customization card updates the command when flags change", () => {
    renderPage();
    const privacy = screen.getByLabelText(/Privacy mode/i) as HTMLSelectElement;
    fireEvent.change(privacy, { target: { value: "auditor" } });
    expect(screen.getByText(/--privacy-mode auditor/i)).toBeInTheDocument();
    const strategy = screen.getByLabelText(/Sampling strategy/i) as HTMLSelectElement;
    fireEvent.change(strategy, { target: { value: "stratified" } });
    expect(screen.getByText(/--sampling-strategy stratified/i)).toBeInTheDocument();
  });

  // CARVETRACE.V04.BUNDLE_EXPORT Phase 4b — bundle format added to the CLI snippet card.
  it("offers Bundle (ZIP) as a format option that surfaces the bundle-formats checkbox group", () => {
    renderPage();
    const format = screen.getByLabelText(/^Format$/i) as HTMLSelectElement;
    // Default state : bundle controls NOT visible.
    expect(screen.queryByTestId("bundle-formats-group")).toBeNull();
    expect(screen.queryByTestId("bundle-cli-only-notice")).toBeNull();
    fireEvent.change(format, { target: { value: "bundle" } });
    // After selection : the CLI-only notice + checkbox group both render.
    expect(screen.getByTestId("bundle-cli-only-notice")).toBeInTheDocument();
    expect(screen.getByTestId("bundle-formats-group")).toBeInTheDocument();
  });

  it("bundle selection injects --format bundle + --bundle-formats into the CLI snippet", () => {
    renderPage();
    const format = screen.getByLabelText(/^Format$/i) as HTMLSelectElement;
    fireEvent.change(format, { target: { value: "bundle" } });
    // Defaults: pdf,json,xml ; CLI snippet must include both flags.
    expect(screen.getByText(/--format bundle/i)).toBeInTheDocument();
    expect(screen.getByText(/--bundle-formats json,pdf,xml/i)).toBeInTheDocument();
    // Output path switches to .zip when bundle selected.
    expect(screen.getByText(/evidence-bundle\.zip/i)).toBeInTheDocument();
  });

  it("toggling a bundle-format checkbox updates the --bundle-formats list", () => {
    renderPage();
    const format = screen.getByLabelText(/^Format$/i) as HTMLSelectElement;
    fireEvent.change(format, { target: { value: "bundle" } });
    // Toggle PDF off ; remaining selection is json,xml.
    const pdfCheckbox = screen.getByLabelText("bundle-format-pdf") as HTMLInputElement;
    expect(pdfCheckbox.checked).toBe(true);
    fireEvent.click(pdfCheckbox);
    expect(screen.getByText(/--bundle-formats json,xml/i)).toBeInTheDocument();
    // Toggle html on ; selection becomes html,json,xml.
    const htmlCheckbox = screen.getByLabelText("bundle-format-html") as HTMLInputElement;
    fireEvent.click(htmlCheckbox);
    expect(screen.getByText(/--bundle-formats html,json,xml/i)).toBeInTheDocument();
  });

  it("bundle CLI-only notice mentions internal-mode raw events + TD-012 operator queue", () => {
    renderPage();
    const format = screen.getByLabelText(/^Format$/i) as HTMLSelectElement;
    fireEvent.change(format, { target: { value: "bundle" } });
    const notice = screen.getByTestId("bundle-cli-only-notice");
    // Operator-mandated honesty: notice must name the v0.4 limitations explicitly.
    expect(notice.textContent).toMatch(/CLI-only in v0\.4/i);
    expect(notice.textContent).toMatch(/internal/i);
    expect(notice.textContent).toMatch(/TD-012/);
    expect(notice.textContent).toMatch(/operator action/i);
  });

  it("submits the audit + displays results with per-article verdicts", async () => {
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValue({
      canonicalHash: "a".repeat(64),
      reportType: "article-12-coverage",
      overallStatus: "COVERED",
      articlesCovered: 7,
      articlesTotal: 7,
      articleVerdicts: [
        {
          articleReference: "12.1",
          verdict: "COVERED",
          mechanism: "Chain emission",
          eventsCount: 42,
          recommendation: "",
          evidenceEventHashes: [],
        },
        {
          articleReference: "12.4",
          verdict: "COVERED",
          mechanism: "BiometricMatchEvent",
          eventsCount: 7,
          recommendation: "",
          evidenceEventHashes: ["b".repeat(64)],
        },
      ],
      downloadUrl: "/audits/ai-evidence/" + "a".repeat(64) + "/download",
    } as never);
    renderPage();
    fireEvent.click(screen.getByText(/Run audit/i));
    expect(await screen.findByText(/capabilities verified/i)).toBeInTheDocument();
    expect(screen.getByText(/Download signed report/i)).toBeInTheDocument();
    // Phase 0 — ArticleVerdictCard now renders the capability label resolved
    // via capabilityLabelFor(articleReference). "12.1" → "Chain emission",
    // "12.4" → "Biometric-match provenance". The raw mechanism string is no
    // longer the visible chip ; the capability label is.
    expect(screen.getByText(/Chain emission/i)).toBeInTheDocument();
    expect(screen.getByText(/Biometric-match provenance/i)).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledWith(
      "/audits/ai-evidence",
      expect.objectContaining({ articles: ["all"], format: "pdf" }),
    );
  });

  it("shows a recommendation for GAP articles", async () => {
    vi.spyOn(apiClient, "post").mockResolvedValue({
      canonicalHash: "a".repeat(64),
      reportType: "article-12-coverage",
      overallStatus: "GAP",
      articlesCovered: 0,
      articlesTotal: 1,
      articleVerdicts: [
        {
          articleReference: "12.3",
          verdict: "GAP",
          mechanism: "RetentionPolicyDeclaration",
          eventsCount: 0,
          recommendation: "Declare a retention policy via `carvetrace retention declare`.",
          evidenceEventHashes: [],
        },
      ],
      downloadUrl: "/audits/ai-evidence/foo/download",
    } as never);
    renderPage();
    fireEvent.click(screen.getByText(/Run audit/i));
    await waitFor(() =>
      expect(screen.getByText(/Declare a retention policy/i)).toBeInTheDocument(),
    );
    expect(screen.getByText(/0\/1 capabilities verified/i)).toBeInTheDocument();
  });
});
