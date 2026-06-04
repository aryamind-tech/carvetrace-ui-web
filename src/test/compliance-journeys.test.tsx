import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AiDecisions from "@/pages/AiDecisions";
import CoverageReport from "@/pages/CoverageReport";
import ReportsHistory from "@/pages/ReportsHistory";
import EventDetail from "@/pages/EventDetail";
import * as apiClient from "@/api/client";

/**
 * CARVETRACE.UI.PROD_GRADE_ESSENTIAL Phase 10 — 3-moment compliance officer
 * journey tests. Vitest+jsdom rather than Playwright so they run on the
 * existing infra (no browser download needed). Cypress/Playwright migration
 * is a v0.3.1 follow-up that adds real browser coverage.
 */

function renderJourneyAt(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={qc}>
        <Routes>
          <Route path="/ai-decisions" element={<AiDecisions />} />
          <Route path="/ai-decisions/audit" element={<CoverageReport />} />
          <Route path="/reports/history" element={<ReportsHistory />} />
          <Route path="/events/:hash" element={<EventDetail />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe("Moment 1 — Monthly compliance routine", () => {
  afterEach(() => vi.restoreAllMocks());

  it("officer can run evidence-coverage audit, see verdict, download report", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({
      canonicalHash: "a".repeat(64),
      reportType: "article-12-coverage",
      overallStatus: "COVERED",
      articlesCovered: 7,
      articlesTotal: 7,
      articleVerdicts: Array.from({ length: 7 }).map((_, i) => ({
        articleReference: ["12.1", "12.2a", "12.2b", "12.2c", "12.2d", "12.3", "12.4"][i],
        verdict: "COVERED",
        mechanism: "Chain emission",
        eventsCount: 10,
        recommendation: "",
        evidenceEventHashes: [],
      })),
      downloadUrl: "/audits/ai-evidence/" + "a".repeat(64) + "/download",
    } as never);

    renderJourneyAt("/ai-decisions/audit");
    fireEvent.click(screen.getByText(/Run audit/i));

    expect(await screen.findByText(/7\/7 capabilities verified/i)).toBeInTheDocument();
    expect(screen.getByText(/Download signed report/i)).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(
      "/audits/ai-evidence",
      expect.objectContaining({ articles: ["all"], format: "pdf" }),
    );
  });
});

describe("Moment 2 — Regulator inquiry on a specific decision", () => {
  afterEach(() => vi.restoreAllMocks());

  it("officer opens event detail, sees crypto-visible proof + temporal bounds", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      hash: "b".repeat(64),
      parentHash: "c".repeat(64),
      seq: 999,
      hlc: 1715817600000,
      eventType: "ai.inference",
      schemaHash: "d".repeat(64),
      producerKeyFingerprint: "e".repeat(64),
      signature: "f".repeat(128),
      payloadHex: "deadbeef",
      payloadPreview: "{...}",
      intendedAfter: [],
      nextHash: "11".repeat(32),
      preAnchorHlc: 1715817500000,
      preAnchorUtc: "2026-05-16T01:18:20Z",
      postAnchorHlc: 1715817700000,
      postAnchorUtc: "2026-05-16T01:21:40Z",
      signatureValid: null,
      chainPositionValid: true,
    } as never);

    renderJourneyAt(`/events/${"b".repeat(64)}`);
    expect(await screen.findByText(/Cryptographic proof/i)).toBeInTheDocument();
    expect(screen.getByText(/Temporal anchoring/i)).toBeInTheDocument();
    expect(screen.getByText(/Existed after/i)).toBeInTheDocument();
    expect(screen.getByText(/Existed before/i)).toBeInTheDocument();
    expect(screen.getByText(/Generate spotlight proof/i)).toBeInTheDocument();
  });
});

describe("Moment 3 — Multi-report retrieval for a quarter", () => {
  afterEach(() => vi.restoreAllMocks());

  it("officer opens reports history, sees list, opens detail, downloads", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue([
      {
        jobId: "job-q1-001",
        status: "COMPLETED",
        format: "pdf",
        sizeBytes: 12345,
        downloadUrl: "/reports/job-q1-001/download",
        submittedAtEpochMs: 1700000000000,
      },
      {
        jobId: "job-q1-002",
        status: "COMPLETED",
        format: "pdf",
        sizeBytes: 23456,
        downloadUrl: "/reports/job-q1-002/download",
        submittedAtEpochMs: 1700100000000,
      },
    ] as never);

    renderJourneyAt("/reports/history");
    await waitFor(() => expect(screen.getByText(/Results \(2\)/i)).toBeInTheDocument());
    fireEvent.click(screen.getAllByText("COMPLETED")[0].closest("tr")!);
    expect(await screen.findByText(/Detail —/i)).toBeInTheDocument();
    expect(screen.getByText(/Download PDF/i)).toBeInTheDocument();
  });
});
