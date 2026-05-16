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

function mockGet(integrity: object) {
  vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
    if (path === "/integrity/status") {
      return Promise.resolve(integrity) as never;
    }
    if (path === "/chain/status") {
      return Promise.reject(new Error("no chain in this test")) as never;
    }
    if (path === "/anchors/latest") {
      return Promise.reject(new Error("no anchor in this test")) as never;
    }
    return Promise.resolve({ items: [], hasMore: false }) as never;
  });
}

describe("Dashboard chain-integrity card", () => {
  beforeEach(() => {
    mockGet({
      status: "PASS",
      lastCheckedAt: new Date().toISOString(),
      eventsChecked: 42,
      durationMillis: 11,
      firstDivergenceSeq: -1,
      divergenceReason: null,
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the integrity card with PASS status", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Chain integrity/i)).toBeInTheDocument();
      expect(screen.getByText("PASS")).toBeInTheDocument();
    });
  });

  it("hides the Run check now button when role lacks run_integrity_check", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockImplementation(
      (op: string) => op === "verify_file",
    );
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Chain integrity/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Run check now/i)).toBeNull();
  });

  it("shows the Run check now button when role has run_integrity_check", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockImplementation(
      (op: string) =>
        op === "run_integrity_check" || op === "verify_file",
    );
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Run check now/i)).toBeInTheDocument();
    });
  });

  it("renders a FAIL banner when a divergence is reported", async () => {
    vi.restoreAllMocks();
    mockGet({
      status: "FAIL",
      lastCheckedAt: new Date().toISOString(),
      eventsChecked: 41,
      durationMillis: 11,
      firstDivergenceSeq: 42,
      divergenceReason: "hash mismatch",
    });
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText("FAIL")).toBeInTheDocument();
      expect(screen.getByText(/Divergence at seq=42/)).toBeInTheDocument();
    });
  });
});
