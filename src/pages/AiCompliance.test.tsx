import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AiCompliance from "./AiCompliance";
import * as apiClient from "@/api/client";

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AiCompliance />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("AiCompliance hub", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all six obligation cards", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      totalEvents: 0,
      eventsByType: {},
      items: [],
    } as never);
    renderPage();
    expect(await screen.findByText(/AI Act compliance/i)).toBeInTheDocument();
    expect(screen.getByText(/Model registration/i)).toBeInTheDocument();
    expect(screen.getByText(/Dataset governance/i)).toBeInTheDocument();
    expect(screen.getByText(/Bias monitoring/i)).toBeInTheDocument();
    expect(screen.getByText(/Sessions \+ operator identification/i)).toBeInTheDocument();
    expect(screen.getByText(/Retention enforcement/i)).toBeInTheDocument();
    expect(screen.getByText(/Biometric matches/i)).toBeInTheDocument();
  });

  it("shows GAP badges when no AI Act events present", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      totalEvents: 0,
      eventsByType: {},
      items: [],
    } as never);
    renderPage();
    await waitFor(() => {
      // At least the model + dataset + bias + retention cards should be GAP
      const gaps = screen.getAllByText(/^Gap$/i);
      expect(gaps.length).toBeGreaterThanOrEqual(4);
    });
  });

  it("shows COVERED when AI Act events exist", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((async (path: string) => {
      if (path === "/chain/stats") {
        return {
          totalEvents: 3,
          eventsByType: {
            "ai.model.registration": 1,
            "ai.dataset.reference": 1,
            "ai.bias.monitoring": 1,
          },
        };
      }
      return { items: [], hasMore: false };
    }) as never);
    renderPage();
    await waitFor(() => {
      const covered = screen.getAllByText(/^Covered$/i);
      // Model + Dataset + Bias = 3 COVERED
      expect(covered.length).toBeGreaterThanOrEqual(3);
    });
  });

  it("shows empty-state hint when no recent AI Act events", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      items: [],
      hasMore: false,
      totalEvents: 0,
      eventsByType: {},
    } as never);
    renderPage();
    expect(
      await screen.findByText(/No AI Act events recorded yet/i),
    ).toBeInTheDocument();
  });
});
