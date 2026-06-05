import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AiDecisions from "./AiDecisions";
import * as apiClient from "@/api/client";

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AiDecisions />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("AiDecisions hub", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Phase A2 (UI) — path-aware mock. The page now queries multiple endpoints with
  // different DTO shapes (/chain/stats, /events, /reports/history,
  // /dashboard/recent-decisions). A single generic mockResolvedValue() returned an object
  // where downstream code expected an array, crashing the render.
  function mockEmpty() {
    vi.spyOn(apiClient, "get").mockImplementation((async (path: string) => {
      if (typeof path === "string" && path.startsWith("/reports/history")) return [];
      if (typeof path === "string" && path.startsWith("/dashboard/recent-decisions")) {
        return { decisions: [], totalInferences: 0 };
      }
      if (typeof path === "string" && path.startsWith("/chain/stats")) {
        return { totalEvents: 0, eventsByType: {} };
      }
      return { items: [], hasMore: false };
    }) as never);
  }

  it("renders obligation cards by signed-artefact (function-named, no article labels)", async () => {
    mockEmpty();
    renderPage();
    // Phase A2 — both breadcrumb + H1 carry "AI Decisions" ; assert at least one is present.
    expect(
      await screen.findAllByText(/AI Decisions/i),
    ).not.toHaveLength(0);
    // Cards are named for the function they attest, no article labels (Article 12 / Annex IV
    // mapping belongs in the coverage report, not on the dashboard surface).
    expect(screen.getByText(/^Model registration$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Dataset reference$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Bias monitoring$/i)).toBeInTheDocument();
    expect(screen.getByText(/^AI session$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Retention policy$/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Generate coverage report/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/View all reports/i)).toBeInTheDocument();
  });

  it("shows GAP badges when no AI Act events present", async () => {
    mockEmpty();
    renderPage();
    await waitFor(() => {
      // At least the model + dataset + bias + retention cards should be GAP
      const gaps = screen.getAllByText(/^Gap$/i);
      expect(gaps.length).toBeGreaterThanOrEqual(4);
    });
  });

  it("shows PRESENT when events of registered types exist (presence-only signal)", async () => {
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
      // CARVETRACE.UI.LAW_INDEPENDENCE Phase 1 — presence ≠ verification.
      // The /chain/stats endpoint signals presence only ; cards surface PRESENT,
      // never bare "COVERED" (which is reserved for the chain-resolved verdict
      // surface on CoverageReport).
      const present = screen.getAllByText(/^PRESENT$/i);
      // Model + Dataset + Bias = 3 present.
      expect(present.length).toBeGreaterThanOrEqual(3);
    });
  });

  it("shows empty-state hint when no recent compliance events + no audits", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((async (path: string) => {
      if (typeof path === "string" && path.startsWith("/reports/history")) {
        return [];
      }
      return { items: [], hasMore: false, totalEvents: 0, eventsByType: {} };
    }) as never);
    renderPage();
    // EmptyState (Phase 6) now uses concise 2-line copy
    expect(
      await screen.findByText(/No compliance events yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No coverage report yet/i),
    ).toBeInTheDocument();
  });
});
