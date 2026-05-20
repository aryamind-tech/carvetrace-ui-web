import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Dashboard from "./Dashboard";
import * as authCtx from "@/contexts/AuthContext";
import * as apiClient from "@/api/client";

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Dashboard />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

/** Default mock that satisfies every /api/v1/dashboard/* + /integrity/check call. */
function mockDashboardEndpoints() {
  vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
    if (path === "/dashboard/events-over-time") {
      return Promise.resolve({
        bucketSpec: "day",
        fromHlc: 0,
        toHlc: 1,
        buckets: [
          {
            bucketStartHlc: 0,
            totalCount: 42,
            countsByEventType: { "00deadbeef": 42 },
          },
        ],
      }) as never;
    }
    if (path === "/dashboard/type-distribution") {
      return Promise.resolve({
        fromHlc: 0,
        toHlc: 1,
        eventTypes: [{ eventType: "00deadbeef", count: 42 }],
        outcomes: [{ outcome: "approved", count: 30 }],
      }) as never;
    }
    if (path === "/dashboard/model-distribution") {
      return Promise.resolve({
        fromHlc: 0,
        toHlc: 1,
        sampleSize: 20,
        models: [{ modelId: "m-x", modelVersion: "v1", count: 7 }],
      }) as never;
    }
    if (path === "/dashboard/oversight-stats") {
      return Promise.resolve({
        fromHlc: 0,
        toHlc: 1,
        coverageRate: 0.85,
        inferenceCount: 100,
        oversightCount: 85,
        decisionsWithoutOversight: 15,
      }) as never;
    }
    if (path === "/dashboard/risk-indicators") {
      return Promise.resolve({ fromHlc: 0, toHlc: 1, indicators: [] }) as never;
    }
    if (path === "/dashboard/recent-activity") {
      return Promise.resolve({
        events: [{ hash: "h1", seq: 0, hlc: Date.now(), eventType: "test" }],
      }) as never;
    }
    if (path === "/dashboard/crypto-state") {
      return Promise.resolve({
        chainHead: { eventCount: 42, lastHlc: Date.now(), lastHash: "deadbeef" },
        latestAnchor: null,
        integrity: { status: "PASS", eventsChecked: 42, lastCheckEpochMillis: Date.now() },
      }) as never;
    }
    return Promise.resolve({}) as never;
  });
}

describe("Dashboard (Phase 3b operational metrics)", () => {
  beforeEach(() => {
    mockDashboardEndpoints();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the three hero metric tiles", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderDashboard();
    // "AI decisions" appears in both the subtitle and the MetricCard label, so
    // we assert via the hero values (42 = bucket totals, 85% = oversight rate,
    // PASS = integrity status) which are unique to the metric tiles.
    await waitFor(() => expect(screen.getByText("42")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("85%")).toBeInTheDocument());
    // "PASS" appears in both the hero MetricCard and the crypto-state compact panel.
    await waitFor(() => expect(screen.getAllByText("PASS").length).toBeGreaterThan(0));
    // Tile labels (sanity check that the MetricCards rendered, not just the values).
    // "oversight coverage" appears in both the subtitle (lowercase) and the MetricCard
    // label (capitalized) — the case-sensitive matcher avoids the duplicate.
    expect(screen.getByText("Oversight coverage")).toBeInTheDocument();
  });

  it("renders the TimeRangeSelector with the 7d default", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText("7d")).toHaveAttribute("aria-pressed", "true");
    });
  });

  it("renders the four chart cards", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Events over time/i)).toBeInTheDocument();
      expect(screen.getByText(/Top models/i)).toBeInTheDocument();
      expect(screen.getByText(/Event types/i)).toBeInTheDocument();
      expect(screen.getByText(/Decision outcomes/i)).toBeInTheDocument();
    });
  });

  it("VIEWER does not see the OPERATOR quick actions", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockImplementation(
      (op: string) => op === "verify_file",
    );
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Quick actions/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Run reconcile/i)).toBeNull();
    expect(screen.queryByText(/Generate Annex IV/i)).toBeNull();
    expect(screen.getByText(/Verify a file/i)).toBeInTheDocument();
    expect(screen.getByText(/Open AI compliance hub/i)).toBeInTheDocument();
  });

  it("OPERATOR sees Run reconcile, Generate report, and Run integrity actions", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockImplementation(
      (op: string) =>
        op === "run_reconcile" ||
        op === "generate_report" ||
        op === "verify_file" ||
        op === "run_integrity_check",
    );
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Run reconcile/i)).toBeInTheDocument();
      expect(screen.getByText(/Generate Annex IV/i)).toBeInTheDocument();
      expect(screen.getByText(/Run integrity check now/i)).toBeInTheDocument();
    });
  });

  it("renders the crypto-state compact panel at the bottom", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Cryptographic state/i)).toBeInTheDocument();
      // "42 events" appears twice in the panel (chain head + integrity sub-label).
      expect(screen.getAllByText(/42 events/i).length).toBeGreaterThan(0);
    });
  });
});
