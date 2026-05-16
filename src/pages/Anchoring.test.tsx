import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Anchoring from "./Anchoring";
import * as authCtx from "@/contexts/AuthContext";
import * as apiClient from "@/api/client";

function renderAnchoring() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <Anchoring />
      </QueryClientProvider>
    </BrowserRouter>,
  );
}

describe("Anchoring role-aware rendering", () => {
  beforeEach(() => {
    // Both /anchors and /anchors/latest are mocked. Empty list is fine.
    vi.spyOn(apiClient, "get").mockResolvedValue([] as never);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("VIEWER sees the timeline but no Anchor now button", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(false);
    renderAnchoring();
    // Page heading still renders.
    await waitFor(() =>
      expect(screen.getByText(/TSA anchoring/i)).toBeInTheDocument(),
    );
    expect(screen.queryByRole("button", { name: /Anchor now/i })).toBeNull();
  });

  it("ADMIN sees the Anchor now button", async () => {
    vi.spyOn(authCtx, "useCanPerform").mockReturnValue(true);
    renderAnchoring();
    await waitFor(() =>
      expect(screen.getByText(/TSA anchoring/i)).toBeInTheDocument(),
    );
    expect(
      screen.getByRole("button", { name: /Anchor now/i }),
    ).toBeInTheDocument();
  });
});
