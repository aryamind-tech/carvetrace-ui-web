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

describe("Dashboard role-aware rendering", () => {
  beforeEach(() => {
    // Empty data for the three useQuery calls so the page renders
    // without crashing on undefined arrays.
    vi.spyOn(apiClient, "get").mockResolvedValue({
      items: [],
      hasMore: false,
    } as never);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("VIEWER does not see the Run reconcile action", () => {
    vi.spyOn(authCtx, "useCanPerform").mockImplementation((op: string) =>
      op === "verify_file",
    );
    renderDashboard();
    expect(screen.queryByText(/Run reconcile/i)).toBeNull();
    expect(screen.queryByText(/Generate Annex IV/i)).toBeNull();
    // VIEWER can still verify files.
    expect(screen.getByText(/Verify a file/i)).toBeInTheDocument();
    // All roles see the AI compliance hub link (no permission gate).
    expect(screen.getByText(/Open AI compliance hub/i)).toBeInTheDocument();
  });

  it("OPERATOR sees Run reconcile and Generate Annex IV actions", () => {
    vi.spyOn(authCtx, "useCanPerform").mockImplementation((op: string) =>
      op === "run_reconcile" ||
      op === "generate_report" ||
      op === "verify_file",
    );
    renderDashboard();
    expect(screen.getByText(/Run reconcile/i)).toBeInTheDocument();
    expect(screen.getByText(/Generate Annex IV supplement/i)).toBeInTheDocument();
  });
});
