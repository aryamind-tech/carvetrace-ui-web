import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProveEvent from "./ProveEvent";
import * as authCtx from "@/contexts/AuthContext";

function renderProveEvent() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ProveEvent />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("ProveEvent role-aware rendering", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("VIEWER sees InsufficientPermissions instead of the generation form", () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "v@example.com",
      role: "VIEWER",
      groups: [],
      permittedOperations: ["view_events"],
    });
    renderProveEvent();
    expect(screen.getByText(/Insufficient permissions/i)).toBeInTheDocument();
    expect(screen.getByText(/generate_spotlight/)).toBeInTheDocument();
    expect(screen.queryByText(/single-event spotlight/i)).toBeNull();
  });

  it("OPERATOR sees the spotlight generation form", () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(true);
    vi.spyOn(authCtx, "useCurrentUser").mockReturnValue({
      username: "o@example.com",
      role: "OPERATOR",
      groups: [],
      permittedOperations: ["generate_spotlight"],
    });
    renderProveEvent();
    // Form's card title shows.
    expect(
      screen.getByText(/Generate a single-event spotlight proof/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Insufficient permissions/i)).toBeNull();
  });
});
