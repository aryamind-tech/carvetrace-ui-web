import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Article12Audit from "./Article12Audit";
import * as apiClient from "@/api/client";

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={qc}>
        <Article12Audit />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("Article12Audit F3", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders the configure form", () => {
    renderPage();
    expect(screen.getByText(/Run Article 12 audit/i)).toBeInTheDocument();
    expect(screen.getByText(/Configure audit/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Output format/i)).toBeInTheDocument();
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
