import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import EventDetail from "./EventDetail";
import * as apiClient from "@/api/client";

function renderAt(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={qc}>
        <Routes>
          <Route path="/events/:hash" element={<EventDetail />} />
        </Routes>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe("EventDetail F1 crypto-visible", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders CryptoProofPanel with chain context + temporal bounds", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      hash: "a".repeat(64),
      parentHash: "b".repeat(64),
      seq: 42,
      hlc: 1715817600000,
      eventType: "ai.model.registration",
      schemaHash: "c".repeat(64),
      producerKeyFingerprint: "d".repeat(64),
      signature: "e".repeat(128),
      payloadHex: "deadbeef",
      payloadPreview: "{...}",
      intendedAfter: [],
      nextHash: "f".repeat(64),
      preAnchorHlc: 1715817500000,
      preAnchorUtc: "2026-05-16T01:18:20Z",
      postAnchorHlc: 1715817700000,
      postAnchorUtc: "2026-05-16T01:21:40Z",
      signatureValid: null,
      chainPositionValid: true,
    } as never);

    renderAt(`/events/${"a".repeat(64)}`);
    expect(await screen.findByText(/Cryptographic proof/i)).toBeInTheDocument();
    expect(screen.getByText(/Temporal anchoring/i)).toBeInTheDocument();
    expect(screen.getByText(/Existed after/i)).toBeInTheDocument();
    expect(screen.getByText(/Existed before/i)).toBeInTheDocument();
    expect(screen.getByText(/Generate spotlight proof/i)).toBeInTheDocument();
    expect(screen.getByText(/Re-verify cryptographically/i)).toBeInTheDocument();
    expect(screen.getByText(/Copy event hash/i)).toBeInTheDocument();
  });
});
