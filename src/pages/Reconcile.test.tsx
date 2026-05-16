import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Reconcile from "./Reconcile";
import * as authCtx from "@/contexts/AuthContext";

function renderReconcile() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Reconcile />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("Reconcile role-aware rendering", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("VIEWER lands on InsufficientPermissions instead of the wizard", () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "v@example.com",
      role: "VIEWER",
      groups: [],
      permittedOperations: ["view_events"],
    });
    renderReconcile();
    expect(screen.getByText(/Insufficient permissions/i)).toBeInTheDocument();
    expect(screen.getByText(/run_reconcile/)).toBeInTheDocument();
    // The wizard's "Source type" field label is NOT rendered.
    expect(screen.queryByText(/Source type/i)).toBeNull();
  });

  it("OPERATOR sees the wizard", () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(true);
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "o@example.com",
      role: "OPERATOR",
      groups: [],
      permittedOperations: ["run_reconcile"],
    });
    renderReconcile();
    // The wizard's unique "Source type" form field is present.
    expect(screen.getByText(/Source type/i)).toBeInTheDocument();
    expect(screen.queryByText(/Insufficient permissions/i)).toBeNull();
  });
});
