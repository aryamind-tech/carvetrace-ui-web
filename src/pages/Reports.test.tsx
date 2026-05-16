import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Reports from "./Reports";
import * as authCtx from "@/contexts/AuthContext";
import * as apiClient from "@/api/client";

function renderReports() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Reports />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("Reports role-aware rendering", () => {
  beforeEach(() => {
    // History query returns an empty list.
    vi.spyOn(apiClient, "get").mockResolvedValue([] as never);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("VIEWER sees InsufficientPermissions instead of the generation form", () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "v@example.com",
      role: "VIEWER",
      groups: [],
      permittedOperations: ["view_reports"],
    });
    renderReports();
    expect(screen.getByText(/Insufficient permissions/i)).toBeInTheDocument();
    expect(screen.getByText(/generate_report/)).toBeInTheDocument();
    // The form's "Generate report" button is absent.
    expect(screen.queryByRole("button", { name: /Generate report/i })).toBeNull();
  });

  it("OPERATOR sees the generation form", () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(true);
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "o@example.com",
      role: "OPERATOR",
      groups: [],
      permittedOperations: ["generate_report"],
    });
    renderReports();
    // The card title that hosts the form is present.
    expect(
      screen.getByText(/Generate a periodic audit report/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Insufficient permissions/i)).toBeNull();
  });
});
