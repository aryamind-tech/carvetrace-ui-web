import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Decisions from "./Decisions";
import * as apiClient from "@/api/client";

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={qc}>
        <Decisions />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("Decisions drill-down page", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders the title, breadcrumbs, time-range selector, and type filter input", async () => {
    vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
      if (path === "/events") {
        return Promise.resolve({ items: [], hasMore: false }) as never;
      }
      return Promise.resolve({ events: [] }) as never;
    });
    renderPage();
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Decisions/i })).toBeInTheDocument();
    });
    expect(screen.getByText("7d")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText(/Filter by type/i)).toBeInTheDocument();
  });

  it("renders the empty-state copy when no events match", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ items: [], hasMore: false } as never);
    renderPage();
    await waitFor(() => {
      expect(
        screen.getByText(/No events match. Try widening the time range/i),
      ).toBeInTheDocument();
    });
  });

  it("renders the event rows when /events returns results within the window", async () => {
    const now = Date.now();
    vi.spyOn(apiClient, "get").mockImplementation((path: string) => {
      if (path === "/events") {
        return Promise.resolve({
          items: [
            {
              hash: "h1",
              parentHash: "p1",
              seq: 5,
              hlc: now - 1000, // inside 7d window
              eventType: "inference",
              schemaHash: "00deadbeef",
              payloadPreview: "{}",
            },
          ],
          hasMore: false,
        }) as never;
      }
      return Promise.resolve({ events: [] }) as never;
    });
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("5")).toBeInTheDocument(); // seq column
      expect(screen.getByText("inference")).toBeInTheDocument();
    });
  });

  it("type-filter input flows back into the /events query", async () => {
    const spy = vi
      .spyOn(apiClient, "get")
      .mockResolvedValue({ items: [], hasMore: false } as never);
    renderPage();
    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith("/events", expect.any(Object)),
    );
    const input = screen.getByLabelText(/Filter by type/i);
    fireEvent.change(input, { target: { value: "biometric" } });
    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith(
        "/events",
        expect.objectContaining({ type: "biometric" }),
      ),
    );
  });
});
