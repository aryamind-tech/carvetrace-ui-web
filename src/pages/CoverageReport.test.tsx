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
    expect(screen.getByText(/Run Article 12 audit/i)).toBeInTheDocument();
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
      downloadUrl: "/audits/article-12/" + "a".repeat(64) + "/download",
    } as never);
    renderPage();
    fireEvent.click(screen.getByText(/Run audit/i));
    expect(await screen.findByText(/articles covered/i)).toBeInTheDocument();
    expect(screen.getByText(/Download signed report/i)).toBeInTheDocument();
    expect(screen.getByText(/Chain emission/i)).toBeInTheDocument();
    expect(screen.getByText(/BiometricMatchEvent/i)).toBeInTheDocument();
    expect(postSpy).toHaveBeenCalledWith(
      "/audits/article-12",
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
      downloadUrl: "/audits/article-12/foo/download",
    } as never);
    renderPage();
    fireEvent.click(screen.getByText(/Run audit/i));
    await waitFor(() =>
      expect(screen.getByText(/Declare a retention policy/i)).toBeInTheDocument(),
    );
    expect(screen.getByText(/0\/1 articles covered/i)).toBeInTheDocument();
  });
});
