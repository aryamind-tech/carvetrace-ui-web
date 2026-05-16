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

describe("Dashboard outbox-integrity card", () => {
  beforeEach(() => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the outbox card with counts when total > 0", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
      if (path === "/outbox/integrity") {
        return Promise.resolve({
          countsByStatus: {
            PENDING: 0,
            PUBLISHING: 0,
            PUBLISHED: 10,
            FAILED: 1,
            TAMPERED: 0,
          },
          total: 11,
          tamperedLast24h: 0,
          lastTamperedAt: null,
        }) as never;
      }
      return Promise.reject(new Error("not in this test")) as never;
    });
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/Outbox integrity/i)).toBeInTheDocument();
      expect(screen.getByText("10")).toBeInTheDocument();
    });
  });

  it("surfaces a red alert when TAMPERED > 0", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
      if (path === "/outbox/integrity") {
        return Promise.resolve({
          countsByStatus: {
            PENDING: 0,
            PUBLISHING: 0,
            PUBLISHED: 0,
            FAILED: 0,
            TAMPERED: 3,
          },
          total: 3,
          tamperedLast24h: 3,
          lastTamperedAt: new Date().toISOString(),
        }) as never;
      }
      return Promise.reject(new Error("not in this test")) as never;
    });
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText(/3 tampered rows detected/i)).toBeInTheDocument();
    });
  });

  it("renders nothing when the outbox endpoint is unavailable", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
      return Promise.reject(new Error(`no endpoint at ${path}`)) as never;
    });
    renderDashboard();
    await waitFor(() => {
      expect(screen.queryByText(/Outbox integrity/i)).toBeNull();
    });
  });
});
