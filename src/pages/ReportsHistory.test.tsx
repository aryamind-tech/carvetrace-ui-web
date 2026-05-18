import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReportsHistory from "./ReportsHistory";
import * as apiClient from "@/api/client";

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={qc}>
        <ReportsHistory />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("ReportsHistory F2", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows empty state when no reports", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue([] as never);
    renderPage();
    expect(
      await screen.findByText(/No reports match the current filters/i),
    ).toBeInTheDocument();
  });

  it("lists reports + opens detail panel on row click", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue([
      {
        jobId: "job-aaaa-bbbb-cccc-dddd",
        status: "COMPLETED",
        format: "pdf",
        sizeBytes: 12345,
        downloadUrl: "/reports/job-aaaa-bbbb-cccc-dddd/download",
        submittedAtEpochMs: 1715817600000,
      },
    ] as never);
    renderPage();
    await waitFor(() => expect(screen.getByText("COMPLETED")).toBeInTheDocument());
    fireEvent.click(screen.getByText(/COMPLETED/i).closest("tr")!);
    expect(await screen.findByText(/Detail —/i)).toBeInTheDocument();
    expect(screen.getByText(/Download PDF/i)).toBeInTheDocument();
  });

  it("filters by format", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue([
      {
        jobId: "job-a",
        status: "COMPLETED",
        format: "pdf",
        downloadUrl: "/reports/job-a/download",
        submittedAtEpochMs: 1715817600000,
      },
      {
        jobId: "job-b",
        status: "COMPLETED",
        format: "html",
        downloadUrl: "/reports/job-b/download",
        submittedAtEpochMs: 1715817600000,
      },
    ] as never);
    renderPage();
    await waitFor(() => expect(screen.getByText(/Results \(2\)/i)).toBeInTheDocument());
    // Filter to PDF only — first combobox is the Format filter (header `Format` collides).
    const selects = screen.getAllByRole("combobox");
    fireEvent.change(selects[0], { target: { value: "pdf" } });
    await waitFor(() =>
      expect(screen.getByText(/Results \(1 of 2\)/i)).toBeInTheDocument(),
    );
  });
});
