import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import ArticleVerdictCard from "./ArticleVerdictCard";
import type { ArticleVerdictDto } from "@/api/types";

function renderCard(verdict: ArticleVerdictDto) {
  return render(
    <BrowserRouter>
      <ArticleVerdictCard verdict={verdict} />
    </BrowserRouter>,
  );
}

/**
 * CARVETRACE.UI.LAW_INDEPENDENCE Phase 1 (Tier 0 truth) — UI verdict equality contract.
 * The chain-resolved backend (Article12VerdictComputer.computeWithChain) emits
 * verdict strings "COVERED" (binding/precedence verified), "PARTIAL", "GAP". The
 * ArticleVerdictCard chip MUST surface those as VERIFIED / PARTIAL / GAP — never
 * the reverse, never a bare COVERED on a presence-only signal.
 *
 * The pinned mapping :
 *   backend "COVERED" → chip "VERIFIED"  (chain-resolved binding/precedence pass)
 *   backend "PARTIAL" → chip "PARTIAL"   (some bound, some unbound)
 *   backend "GAP"     → chip "GAP"       (no bound events)
 */
describe("ArticleVerdictCard UI/backend equality contract", () => {
  it("backend COVERED → chip shows VERIFIED for a chain-resolved capability", () => {
    renderCard({
      articleReference: "12.2d",
      verdict: "COVERED",
      mechanism: "HumanOversightEvent + OversightBindingVerifier",
      eventsCount: 1,
      recommendation: "",
      evidenceEventHashes: [],
    });
    expect(screen.getByText("VERIFIED")).toBeInTheDocument();
    expect(screen.getByText(/Human-oversight recorded/i)).toBeInTheDocument();
    // Crucially : the chip MUST NOT say "COVERED" (the legacy presence label)
    // when the backend has returned a chain-resolved binding verdict.
    expect(screen.queryByText(/^COVERED$/)).not.toBeInTheDocument();
  });

  it("backend PARTIAL → chip shows PARTIAL with the unbound delta reason", () => {
    renderCard({
      articleReference: "12.2d",
      verdict: "PARTIAL",
      mechanism: "HumanOversightEvent + OversightBindingVerifier",
      eventsCount: 1,
      recommendation: "1 of 2 events bound-verified ; 1 event(s) present but unbound",
      evidenceEventHashes: [],
    });
    expect(screen.getByText("PARTIAL")).toBeInTheDocument();
    expect(screen.getByText(/1 of 2 events bound-verified/)).toBeInTheDocument();
  });

  it("backend GAP → chip shows GAP for a chain with only unbound events", () => {
    renderCard({
      articleReference: "12.2d",
      verdict: "GAP",
      mechanism: "HumanOversightEvent + OversightBindingVerifier",
      eventsCount: 0,
      recommendation: "events present but none bind on chain",
      evidenceEventHashes: [],
    });
    expect(screen.getByText("GAP")).toBeInTheDocument();
  });

  it("article reference 14 resolves to 'Human-oversight verified' capability label", () => {
    renderCard({
      articleReference: "14",
      verdict: "COVERED",
      mechanism: "Article14Audit",
      eventsCount: 1,
      recommendation: "",
      evidenceEventHashes: [],
    });
    expect(screen.getByText(/Human-oversight verified/i)).toBeInTheDocument();
    expect(screen.getByText("VERIFIED")).toBeInTheDocument();
  });

  it("unknown article reference renders faithfully (no invented label)", () => {
    renderCard({
      articleReference: "future.99",
      verdict: "PARTIAL",
      mechanism: "future capability",
      eventsCount: 0,
      recommendation: "",
      evidenceEventHashes: [],
    });
    // Faithful : unknown reference renders the raw wire value.
    expect(screen.getByText("future.99")).toBeInTheDocument();
  });
});
