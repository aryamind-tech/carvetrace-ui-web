import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Anchoring from "./Anchoring";
import * as apiClient from "@/api/client";

function renderAnchoring() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Anchoring />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

/**
 * ANCHOR_SIMPLIFICATION — the Timestamping page shows two non-overlapping sections
 * (Bitcoin Anchoring + Report Timestamping) and NEVER renders a manual-trigger
 * button. Both mechanisms are automatic by design.
 */
describe("Anchoring (Timestamping) page", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue([] as never);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the Timestamping page header and both sections", async () => {
    renderAnchoring();
    await waitFor(() =>
      expect(screen.getByText(/^Timestamping$/i)).toBeInTheDocument(),
    );
    expect(
      screen.getByText(/Bitcoin Anchoring \(continuous\)/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Report Timestamping \(on report generation\)/i),
    ).toBeInTheDocument();
  });

  it("never renders a manual anchor trigger", async () => {
    renderAnchoring();
    await waitFor(() =>
      expect(screen.getByText(/^Timestamping$/i)).toBeInTheDocument(),
    );
    expect(screen.queryByRole("button", { name: /Anchor now/i })).toBeNull();
    expect(screen.queryByText(/Anchor now/i)).toBeNull();
  });

  it("surfaces the empty state when there are no anchors yet", async () => {
    renderAnchoring();
    await waitFor(() =>
      expect(screen.getByText(/No Bitcoin anchors yet/i)).toBeInTheDocument(),
    );
  });

  it("renders Bitcoin coverage metrics when OTS anchors exist", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue([
      {
        anchorTimeHlc: 1_700_000_000_000,
        chainHeadAtAnchor: "a".repeat(64),
        tsaProvider: "OpenTimestamps:alice",
        ageSeconds: 3600,
        status: "UNVERIFIED",
        btcBlockHeight: 800_000,
        btcBlockHash: "0".repeat(64),
        btcBlockTimeUnix: 1_700_003_600,
        otsUpgradeStatus: "ok",
      },
    ] as never);
    renderAnchoring();
    await waitFor(() =>
      expect(screen.getByText(/Last anchor submitted/i)).toBeInTheDocument(),
    );
    // Block reference renders both as a link (in the headline) and in the detail
    // table — both occurrences are acceptable, we just confirm the data landed.
    expect(screen.getAllByText(/#800000/).length).toBeGreaterThan(0);
  });
});
