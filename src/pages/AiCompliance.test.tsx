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

  it("renders Article 12 obligation cards by signed-artefact (post Phase 7 refonte)", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      totalEvents: 0,
      eventsByType: {},
      items: [],
    } as never);
    renderPage();
    expect(await screen.findByText(/AI Act compliance/i)).toBeInTheDocument();
    expect(screen.getByText(/Latest model registered/i)).toBeInTheDocument();
    expect(screen.getByText(/Latest dataset referenced/i)).toBeInTheDocument();
    expect(screen.getByText(/Latest bias monitoring/i)).toBeInTheDocument();
    expect(screen.getByText(/Latest AI session/i)).toBeInTheDocument();
    expect(screen.getByText(/Active retention policy/i)).toBeInTheDocument();
    // Quick actions point at signed-artefact workflows (PageHeader action + Quick actions card render the same CTA)
    expect(screen.getAllByText(/Run Article 12 audit/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/View all reports/i)).toBeInTheDocument();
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
      if (typeof path === "string" && path.startsWith("/reports/history")) {
        return [];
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

  it("shows empty-state hint when no recent AI Act events + no audits", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((async (path: string) => {
      if (typeof path === "string" && path.startsWith("/reports/history")) {
        return [];
      }
      return { items: [], hasMore: false, totalEvents: 0, eventsByType: {} };
    }) as never);
    renderPage();
    // EmptyState (Phase 6) now uses concise 2-line copy
    expect(
      await screen.findByText(/No AI Act events yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No Article 12 audit yet/i),
    ).toBeInTheDocument();
  });
});
